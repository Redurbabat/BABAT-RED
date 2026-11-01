import HealthKit
import SwiftUI

/// Native HealthKit view: never injects personal health data into the WKWebView,
/// JavaScript, analytics or an external AI provider.
struct AppleHealthDashboard: View {
    @Environment(\.dismiss) private var dismiss
    @StateObject private var reader = AppleHealthReader()

    private let background = Color(red: 0.035, green: 0.042, blue: 0.047)
    private let surface = Color(red: 0.083, green: 0.094, blue: 0.102)
    private let ivory = Color(red: 0.96, green: 0.95, blue: 0.92)
    private let muted = Color(red: 0.68, green: 0.71, blue: 0.73)
    private let red = Color(red: 0.94, green: 0.22, blue: 0.26)

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    header
                    connectionCard
                    if reader.requestedAccess {
                        statisticsCards
                        chartCard
                        analysisCard
                    }
                    Text("Nur eine lokale Auswertung. Kein medizinischer Befund. Health-Daten werden weder in die Webseite übertragen noch an Jev oder andere KI-Dienste gesendet.")
                        .font(.footnote)
                        .foregroundStyle(muted)
                        .padding(.horizontal, 2)
                }
                .padding(18)
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .background(background)
            .navigationTitle("Apple Health")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Fertig") { dismiss() }
                        .foregroundStyle(red)
                }
            }
        }
        .navigationViewStyle(.stack)
        .preferredColorScheme(.dark)
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack(spacing: 9) {
                Image(systemName: "heart.text.square.fill")
                    .font(.title2)
                    .foregroundStyle(red)
                Text("RED KÖRPER")
                    .font(.caption.bold())
                    .tracking(1.4)
                    .foregroundStyle(red)
            }
            Text("Deine Gesundheit.\nDeine Daten.")
                .font(.system(size: 30, weight: .bold, design: .rounded))
                .foregroundStyle(ivory)
                .fixedSize(horizontal: false, vertical: true)
            Text("Sieben Tage in einer ruhigen Übersicht – direkt aus Apple Health, nur mit deiner Erlaubnis.")
                .font(.subheadline)
                .foregroundStyle(muted)
        }
        .padding(.vertical, 7)
    }

    private var connectionCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack(alignment: .top, spacing: 12) {
                Image(systemName: "lock.shield.fill")
                    .foregroundStyle(red)
                    .font(.title2)
                    .accessibilityHidden(true)
                VStack(alignment: .leading, spacing: 5) {
                    Text("Privat verbunden")
                        .font(.headline)
                        .foregroundStyle(ivory)
                    Text(reader.requestedAccess
                         ? "Zugriff wurde angefragt. Apple erlaubt es nicht, verweigerte Leserechte zu erkennen."
                         : "Du entscheidest, welche Werte die App lesen darf. Es wird nichts in Apple Health geschrieben.")
                        .font(.footnote)
                        .foregroundStyle(muted)
                }
            }

            if reader.busy {
                HStack(spacing: 10) {
                    ProgressView().tint(red)
                    Text("Health-Daten werden lokal gelesen …")
                        .font(.footnote)
                        .foregroundStyle(muted)
                }
            }

            if !reader.requestedAccess {
                Button {
                    Task { await reader.connect() }
                } label: {
                    Label("Mit Apple Health verbinden", systemImage: "heart.circle")
                        .font(.headline)
                        .frame(maxWidth: .infinity, minHeight: 50)
                }
                .buttonStyle(.borderedProminent)
                .tint(red)
                .disabled(reader.busy || !reader.available)
                .accessibilityIdentifier("connectAppleHealth")
            } else {
                Button {
                    Task { await reader.refresh() }
                } label: {
                    Label("Daten aktualisieren", systemImage: "arrow.clockwise")
                        .frame(maxWidth: .infinity, minHeight: 46)
                }
                .buttonStyle(.bordered)
                .tint(red)
                .disabled(reader.busy)
            }

            Text(reader.message)
                .font(.footnote)
                .foregroundStyle(muted)
                .fixedSize(horizontal: false, vertical: true)
                .accessibilityIdentifier("healthStatus")

            if !reader.available {
                Text("Apple Health ist auf diesem Gerät nicht verfügbar.")
                    .font(.footnote.bold())
                    .foregroundStyle(red)
            }
        }
        .padding(17)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private var statisticsCards: some View {
        LazyVGrid(columns: [GridItem(.flexible(), spacing: 10),
                             GridItem(.flexible(), spacing: 10)], spacing: 10) {
            metric("Schritte", icon: "figure.walk", value: formatNumber(mean(\.steps)),
                   description: "Ø pro Tag mit Daten")
            metric("Aktive Energie", icon: "flame", value: formatNumber(mean(\.activeKilocalories), suffix: "kcal"),
                   description: "Ø pro Tag mit Daten")
            metric("Ruhepuls", icon: "heart", value: formatNumber(mean(\.restingHeartRate), suffix: "bpm"),
                   description: "Ø der verfügbaren Tage")
            metric("Schlaf", icon: "moon.zzz", value: formatHours(mean(\.sleepHours)),
                   description: "Ø pro Nacht mit Daten")
        }
    }

    private func metric(_ title: String, icon: String, value: String, description: String) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            HStack {
                Image(systemName: icon)
                    .foregroundStyle(red)
                    .accessibilityHidden(true)
                Text(title)
                    .font(.subheadline)
                    .foregroundStyle(muted)
            }
            Text(value)
                .font(.system(size: 23, weight: .semibold, design: .rounded))
                .foregroundStyle(ivory)
                .minimumScaleFactor(0.75)
                .lineLimit(1)
            Text(description)
                .font(.caption)
                .foregroundStyle(muted)
        }
        .frame(maxWidth: .infinity, minHeight: 102, alignment: .leading)
        .padding(14)
        .background(surface, in: RoundedRectangle(cornerRadius: 16))
    }

    private var chartCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Text("Schritte im Wochenverlauf")
                .font(.headline)
                .foregroundStyle(ivory)
            Text("Heute ist noch nicht abgeschlossen. Ein Strich bedeutet: keine Messdaten verfügbar.")
                .font(.caption)
                .foregroundStyle(muted)

            let maximum = max(1.0, reader.days.compactMap(\.steps).max() ?? 1)
            HStack(alignment: .bottom, spacing: 8) {
                ForEach(reader.days) { day in
                    VStack(spacing: 7) {
                        Spacer(minLength: 0)
                        if let steps = day.steps {
                            RoundedRectangle(cornerRadius: 6)
                                .fill(red.opacity(Calendar.current.isDateInToday(day.date) ? 0.6 : 0.95))
                                .frame(height: CGFloat(max(4, steps / maximum * 114)))
                        } else {
                            Capsule().fill(muted.opacity(0.35)).frame(height: 4)
                        }
                        Text(day.date, format: .dateTime.weekday(.narrow))
                            .font(.caption2.bold())
                            .foregroundStyle(muted)
                    }
                    .frame(maxWidth: .infinity)
                    .accessibilityElement(children: .ignore)
                    .accessibilityLabel("\(day.date.formatted(date: .abbreviated, time: .omitted)): \(day.steps.map { "\(Int($0.rounded())) Schritte" } ?? "Keine Messwerte")")
                }
            }
            .frame(height: 148)
        }
        .padding(17)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private var analysisCard: some View {
        VStack(alignment: .leading, spacing: 11) {
            Label("Lokale Analyse", systemImage: "chart.bar.xaxis")
                .font(.headline)
                .foregroundStyle(ivory)

            Text(stepTrend)
                .font(.subheadline)
                .foregroundStyle(muted)

            Text("Die Durchschnittswerte berücksichtigen nur Tage mit vorhandenen Messungen. Fehlende Werte werden nicht als null interpretiert; Schlaf wird dem Aufwachdatum zugeordnet.")
                .font(.footnote)
                .foregroundStyle(muted)
        }
        .padding(17)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private func mean(_ key: KeyPath<HealthDay, Double?>) -> Double? {
        let samples = reader.days.compactMap { $0[keyPath: key] }
        guard !samples.isEmpty else { return nil }
        return samples.reduce(0.0, +) / Double(samples.count)
    }

    private func formatNumber(_ number: Double?, suffix: String = "") -> String {
        guard let number = number, number.isFinite else { return "–" }
        let value = Int(number.rounded()).formatted(.number.grouping(.automatic))
        return suffix.isEmpty ? value : "\(value) \(suffix)"
    }

    private func formatHours(_ hours: Double?) -> String {
        guard let hours = hours, hours.isFinite else { return "–" }
        return String(format: "%.1f h", hours)
    }

    private var stepTrend: String {
        // Only complete calendar days enter the comparison; today is incomplete.
        let complete = Array(reader.days.dropLast())
        let earlier = Array(complete.prefix(3)).compactMap(\.steps)
        let recent = Array(complete.suffix(3)).compactMap(\.steps)
        guard earlier.count >= 2, recent.count >= 2 else {
            return "Für einen Vergleich fehlen noch Messwerte aus mindestens zwei Tagen in beiden Zeiträumen."
        }
        let first = earlier.reduce(0, +) / Double(earlier.count)
        let last = recent.reduce(0, +) / Double(recent.count)
        guard first > 0 else {
            return "Die früheren Tage enthalten keinen vergleichbaren Schrittwert."
        }
        let change = (last - first) / first * 100
        let amount = Int(abs(change).rounded())
        if abs(change) < 1 {
            return "Die durchschnittliche Schrittzahl war in den letzten drei abgeschlossenen Tagen ungefähr unverändert."
        }
        let direction = change > 0 ? "höher" : "niedriger"
        return "In den letzten drei abgeschlossenen Tagen lag dein Schrittdurchschnitt rund \(amount) % \(direction) als in den drei Tagen davor."
    }
}
