import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// Eigenstaendige native iPhone-Oberflaeche. Sie liest erst nach Ordnerfreigabe
/// und sortiert nur nach ausdruecklichem Tippen auf "Start".
struct RedCleanView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var showsPicker = false
    @State private var selectedFolder: URL?
    @State private var candidates: [RedCleanPlanItem] = []
    @State private var lastMoves: [RedCleanMove] = []
    @State private var errors: [String] = []
    @State private var isBusy = false
    @State private var message = "Waehle einen Ordner aus der Dateien-App."
    private let gold = Color(red: 0.83, green: 0.70, blue: 0.45)

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    VStack(alignment: .leading, spacing: 8) {
                        Label("RED Clean", systemImage: "folder.badge.gearshape")
                            .font(.system(size: 29, weight: .bold))
                            .foregroundColor(gold)
                        Text("Deine Dateien. Deine Freigabe.")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                        Text("Nur Dateien direkt im ausgewaehlten Ordner werden nach Dateityp einsortiert. Vorhandene Unterordner bleiben unveraendert.")
                            .font(.callout)
                            .foregroundColor(.secondary)
                    }

                    Button {
                        showsPicker = true
                    } label: {
                        Label(selectedFolder == nil ? "Ordner freigeben" : "Anderen Ordner waehlen",
                              systemImage: "folder")
                            .frame(maxWidth: .infinity, minHeight: 48)
                    }
                    .buttonStyle(.bordered)
                    .tint(gold)
                    .disabled(isBusy)

                    if let folder = selectedFolder {
                        HStack {
                            Image(systemName: "checkmark.shield")
                                .foregroundColor(gold)
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Freigegebener Ordner")
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                                Text(folder.lastPathComponent)
                                    .font(.headline)
                                    .lineLimit(2)
                            }
                            Spacer()
                        }
                        .padding(14)
                        .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))
                    }

                    if isBusy {
                        ProgressView("Dateien verarbeiten …")
                            .tint(gold)
                    } else {
                        Text(message)
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                            .accessibilityIdentifier("redCleanStatus")
                    }

                    if !candidates.isEmpty {
                        VStack(alignment: .leading, spacing: 12) {
                            Text("Vorschau · \(candidates.count) Dateien")
                                .font(.headline)

                            ForEach(categoryCounts, id: \.key) { entry in
                                HStack {
                                    Image(systemName: "folder.fill")
                                        .foregroundColor(gold)
                                    Text(entry.key)
                                    Spacer()
                                    Text("\(entry.value)")
                                        .monospacedDigit()
                                        .foregroundColor(.secondary)
                                }
                                .font(.subheadline)
                                .padding(.vertical, 4)
                            }
                        }
                        .padding(16)
                        .background(Color.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 16))

                        Button(action: startSorting) {
                            Label("Start · \(candidates.count) Dateien sortieren",
                                  systemImage: "play.fill")
                                .fontWeight(.semibold)
                                .frame(maxWidth: .infinity, minHeight: 52)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(gold)
                        .foregroundColor(.black)
                        .disabled(isBusy)
                        .accessibilityIdentifier("redCleanStart")
                    }

                    if !lastMoves.isEmpty {
                        Button(action: undoLast) {
                            Label("Letzte \(lastMoves.count) Verschiebungen rueckgaengig",
                                  systemImage: "arrow.uturn.backward")
                                .frame(maxWidth: .infinity, minHeight: 48)
                        }
                        .buttonStyle(.bordered)
                        .tint(gold)
                        .disabled(isBusy)
                    }

                    if !errors.isEmpty {
                        VStack(alignment: .leading, spacing: 8) {
                            Text("Nicht verschoben (\(errors.count))")
                                .font(.headline)
                            ForEach(Array(errors.prefix(20).enumerated()), id: \.offset) { entry in
                                Text(entry.element)
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                            }
                        }
                        .padding(14)
                        .background(Color.white.opacity(0.05), in: RoundedRectangle(cornerRadius: 14))
                    }

                    Text("Nichts wird geloescht oder an einen KI-Dienst gesendet. Manche iCloud- und Drittanbieter-Ordner erlauben kein Verschieben; diese Dateien bleiben unveraendert.")
                        .font(.caption)
                        .foregroundColor(.secondary)
                }
                .padding(20)
                .frame(maxWidth: 620)
                .frame(maxWidth: .infinity)
            }
            .background(Color(red: 0.035, green: 0.039, blue: 0.041).ignoresSafeArea())
            .navigationBarTitleDisplayMode(.inline)
            .navigationTitle("Dateien aufraeumen")
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Fertig") { dismiss() }
                        .foregroundColor(gold)
                }
            }
            .sheet(isPresented: $showsPicker) {
                RedCleanFolderPicker { url in
                    loadPreview(for: url)
                }
            }
        }
        .navigationViewStyle(.stack)
        .preferredColorScheme(.dark)
    }

    private var categoryCounts: [(key: String, value: Int)] {
        let counts = Dictionary(grouping: candidates, by: \.category).mapValues(\.count)
        return counts.map { (key: $0.key, value: $0.value) }
            .sorted { $0.key.localizedStandardCompare($1.key) == .orderedAscending }
    }

    private func loadPreview(for folder: URL) {
        selectedFolder = folder
        candidates = []
        lastMoves = []
        errors = []
        message = "Ordner wird geprueft …"
        isBusy = true

        Task.detached {
            let scoped = folder.startAccessingSecurityScopedResource()
            defer { if scoped { folder.stopAccessingSecurityScopedResource() } }
            do {
                let found = try RedCleanFolderEngine.preview(folder: folder)
                await MainActor.run {
                    candidates = found
                    message = found.isEmpty
                        ? "Keine passenden Dateien im ausgewaehlten Ordner."
                        : "Vorschau fertig. Erst mit Start werden Dateien verschoben."
                    isBusy = false
                }
            } catch {
                await MainActor.run {
                    errors = [error.localizedDescription]
                    message = "Ordner konnte nicht gelesen werden."
                    isBusy = false
                }
            }
        }
    }

    private func startSorting() {
        guard let folder = selectedFolder, !candidates.isEmpty, !isBusy else { return }
        let plan = candidates
        isBusy = true
        errors = []

        Task.detached {
            let scoped = folder.startAccessingSecurityScopedResource()
            defer { if scoped { folder.stopAccessingSecurityScopedResource() } }
            let result = RedCleanFolderEngine.sort(folder: folder, plan: plan)
            await MainActor.run {
                lastMoves = result.moved
                errors = result.errors
                candidates = []
                message = "\(result.moved.count) Dateien einsortiert. \(result.errors.count) Fehler."
                isBusy = false
            }
        }
    }

    private func undoLast() {
        guard let folder = selectedFolder, !lastMoves.isEmpty, !isBusy else { return }
        let previous = lastMoves
        isBusy = true
        errors = []

        Task.detached {
            let scoped = folder.startAccessingSecurityScopedResource()
            defer { if scoped { folder.stopAccessingSecurityScopedResource() } }
            let result = RedCleanFolderEngine.undo(previous)
            let restoredDestinations = Set(result.moved.map { $0.destination.standardizedFileURL })
            await MainActor.run {
                lastMoves = previous.filter { !restoredDestinations.contains($0.destination.standardizedFileURL) }
                errors = result.errors
                message = "\(result.moved.count) Dateien zurueckverschoben."
                isBusy = false
            }
        }
    }
}

private struct RedCleanFolderPicker: UIViewControllerRepresentable {
    let onPick: (URL) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(onPick: onPick) }

    func makeUIViewController(context: Context) -> UIDocumentPickerViewController {
        let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)
        picker.allowsMultipleSelection = false
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ controller: UIDocumentPickerViewController, context: Context) {}

    final class Coordinator: NSObject, UIDocumentPickerDelegate {
        let onPick: (URL) -> Void

        init(onPick: @escaping (URL) -> Void) { self.onPick = onPick }

        func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
            guard let folder = urls.first else { return }
            onPick(folder)
        }
    }
}
