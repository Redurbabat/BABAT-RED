import Combine
import Foundation
import HealthKit

/// An in-memory daily summary. Missing permissions or samples are shown as nil,
/// never invented as zero. Health data is not written to disk or exposed to web code.
struct HealthDay: Identifiable {
    let date: Date
    var steps: Double?
    var activeKilocalories: Double?
    var restingHeartRate: Double?
    var sleepHours: Double?

    var id: Date { date }
}

@MainActor
final class AppleHealthReader: ObservableObject {
    @Published private(set) var days: [HealthDay] = []
    @Published private(set) var busy = false
    @Published private(set) var requestedAccess = false
    @Published private(set) var message = "Verbinde Apple Health, um deine letzten sieben Tage lokal auszuwerten."

    private let store = HKHealthStore()
    let available = HKHealthStore.isHealthDataAvailable()

    private var readTypes: Set<HKObjectType> {
        let types: [HKObjectType] = [
            HKObjectType.quantityType(forIdentifier: .stepCount)!,
            HKObjectType.quantityType(forIdentifier: .activeEnergyBurned)!,
            HKObjectType.quantityType(forIdentifier: .restingHeartRate)!,
            HKObjectType.categoryType(forIdentifier: .sleepAnalysis)!
        ]
        return Set(types)
    }

    func connect() async {
        guard !busy else { return }
        guard available else {
            message = "Apple Health ist auf diesem Gerät nicht verfügbar."
            return
        }
        busy = true
        defer { busy = false }
        do {
            // No write access is ever requested.
            try await store.requestAuthorization(toShare: [], read: readTypes)
            // Apple intentionally does not reveal whether read access was denied.
            requestedAccess = true
            try await fetchSummary()
        } catch {
            message = "Apple Health konnte nicht gelesen werden: \(error.localizedDescription)"
        }
    }

    func refresh() async {
        guard requestedAccess, available, !busy else { return }
        busy = true
        defer { busy = false }
        do {
            try await fetchSummary()
        } catch {
            message = "Aktualisieren fehlgeschlagen: \(error.localizedDescription)"
        }
    }

    private func fetchSummary() async throws {
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: Date())
        guard let start = calendar.date(byAdding: .day, value: -6, to: today),
              let end = calendar.date(byAdding: .day, value: 1, to: today) else {
            message = "Datumsbereich nicht verfügbar."
            return
        }

        async let stepCounts = dailyStatistics(
            .stepCount, unit: .count(), options: .cumulativeSum, start: start, end: end
        )
        async let activeEnergy = dailyStatistics(
            .activeEnergyBurned, unit: .kilocalorie(), options: .cumulativeSum, start: start, end: end
        )
        async let restingBPM = dailyStatistics(
            .restingHeartRate, unit: HKUnit.count().unitDivided(by: .minute()),
            options: .discreteAverage, start: start, end: end
        )
        async let sleep = dailySleep(start: start, end: end)
        let (steps, energy, heart, sleepHours) = try await (stepCounts, activeEnergy, restingBPM, sleep)

        days = (0..<7).compactMap { index in
            guard let date = calendar.date(byAdding: .day, value: index, to: start) else { return nil }
            return HealthDay(
                date: date,
                steps: steps[index],
                activeKilocalories: energy[index],
                restingHeartRate: heart[index],
                sleepHours: sleepHours[index]
            )
        }

        if days.allSatisfy({ $0.steps == nil && $0.activeKilocalories == nil &&
                            $0.restingHeartRate == nil && $0.sleepHours == nil }) {
            message = "Keine Health-Daten gefunden. Daten können fehlen oder der Lesezugriff wurde nicht erteilt. Prüfe Health → Datenzugriff & Geräte."
        } else {
            message = "Stand: \(Date().formatted(date: .omitted, time: .shortened)) · Daten bleiben nur auf diesem iPhone in der geöffneten Ansicht."
        }
    }

    private func dailyStatistics(
        _ identifier: HKQuantityTypeIdentifier,
        unit: HKUnit,
        options: HKStatisticsOptions,
        start: Date,
        end: Date
    ) async throws -> [Double?] {
        guard let type = HKObjectType.quantityType(forIdentifier: identifier) else {
            return Array(repeating: nil, count: 7)
        }
        return try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<[Double?], Error>) in
            let predicate = HKQuery.predicateForSamples(withStart: start, end: end, options: .strictStartDate)
            let query = HKStatisticsCollectionQuery(
                quantityType: type,
                quantitySamplePredicate: predicate,
                options: options,
                anchorDate: start,
                intervalComponents: DateComponents(day: 1)
            )
            query.initialResultsHandler = { _, result, error in
                if let error = error {
                    continuation.resume(throwing: error)
                    return
                }
                var values = [Double?](repeating: nil, count: 7)
                result?.enumerateStatistics(from: start, to: end) { stats, _ in
                    guard let index = Calendar.current.dateComponents(
                        [.day], from: start, to: stats.startDate
                    ).day, (0..<7).contains(index) else { return }
                    let quantity = options.contains(.cumulativeSum)
                        ? stats.sumQuantity() : stats.averageQuantity()
                    values[index] = quantity?.doubleValue(for: unit)
                }
                continuation.resume(returning: values)
            }
            store.execute(query)
        }
    }

    /// Sleep stages are merged to avoid double-counting overlapping samples.
    /// An overnight session is shown on the calendar day when it ends.
    private func dailySleep(start: Date, end: Date) async throws -> [Double?] {
        guard let type = HKObjectType.categoryType(forIdentifier: .sleepAnalysis) else {
            return Array(repeating: nil, count: 7)
        }
        return try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<[Double?], Error>) in
            let predicate = HKQuery.predicateForSamples(
                withStart: start.addingTimeInterval(-12 * 3600),
                end: end,
                options: []
            )
            let query = HKSampleQuery(
                sampleType: type, predicate: predicate, limit: HKObjectQueryNoLimit,
                sortDescriptors: nil
            ) { _, samples, error in
                if let error = error {
                    continuation.resume(throwing: error)
                    return
                }
                var intervals = [[DateInterval]](repeating: [], count: 7)
                for case let item as HKCategorySample in samples ?? [] {
                    // 0 = in bed, 2 = awake; 1 and 3…5 are asleep stages.
                    guard item.value == 1 || (3...5).contains(item.value) else { continue }
                    let wakeDay = Calendar.current.startOfDay(for: item.endDate)
                    guard let index = Calendar.current.dateComponents(
                        [.day], from: start, to: wakeDay
                    ).day, (0..<7).contains(index), item.endDate > item.startDate else { continue }
                    intervals[index].append(DateInterval(start: item.startDate, end: item.endDate))
                }
                let values: [Double?] = intervals.map { group in
                    guard !group.isEmpty else { return nil }
                    let sorted = group.sorted { $0.start < $1.start }
                    var merged: [DateInterval] = []
                    for interval in sorted {
                        if let previous = merged.last, interval.start <= previous.end {
                            merged[merged.count - 1] = DateInterval(
                                start: previous.start, end: max(previous.end, interval.end)
                            )
                        } else {
                            merged.append(interval)
                        }
                    }
                    return merged.reduce(0.0) { $0 + $1.duration } / 3600
                }
                continuation.resume(returning: values)
            }
            store.execute(query)
        }
    }
}
