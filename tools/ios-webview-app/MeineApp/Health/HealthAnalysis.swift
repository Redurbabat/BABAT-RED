import Foundation

enum StepTrend: Equatable {
    case insufficientData
    case noBaseline
    case stable
    case higher(Int)
    case lower(Int)
}

/// Pure local analysis. No HealthKit handles, network, persistence or AI.
enum HealthAnalysis {
    static func average(_ days: [Double?]) -> Double? {
        let available = days.compactMap { $0 }.filter { $0.isFinite }
        guard !available.isEmpty else { return nil }
        return available.reduce(0, +) / Double(available.count)
    }

    /// Compare two sets of completed days. At least two measured days per
    /// period are required so an absent permission never looks like zero.
    static func compareSteps(earlier: [Double?], recent: [Double?]) -> StepTrend {
        let first = earlier.compactMap { $0 }.filter { $0.isFinite }
        let last = recent.compactMap { $0 }.filter { $0.isFinite }
        guard first.count >= 2, last.count >= 2 else { return .insufficientData }
        let firstMean = first.reduce(0, +) / Double(first.count)
        let lastMean = last.reduce(0, +) / Double(last.count)
        guard firstMean > 0 else { return .noBaseline }
        let change = (lastMean - firstMean) / firstMean * 100
        guard change.isFinite else { return .insufficientData }
        guard abs(change) >= 1 else { return .stable }
        let rounded = Int(abs(change).rounded())
        return change > 0 ? .higher(rounded) : .lower(rounded)
    }
}
