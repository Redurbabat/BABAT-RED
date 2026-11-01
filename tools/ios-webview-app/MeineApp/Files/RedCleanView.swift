import SwiftUI
import UIKit
import UniformTypeIdentifiers

/// Native iPhone-Oberflaeche im bestehenden BABAT-RED-Wrapper.
/// Der iOS-Dateien-Dialog legt den einzigen zulaessigen Stammordner fest.
struct RedCleanView: View {
    @Environment(\.dismiss) private var dismiss
    @StateObject private var organizer = FolderOrganizer()
    @State private var showsPicker = false
    @State private var selectionError: String?
    @State private var jevKey = ""

    private let gold = Color(red: 0.83, green: 0.70, blue: 0.45)

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 18) {
                    VStack(alignment: .leading, spacing: 7) {
                        Label("RED Clean", systemImage: "folder.badge.gearshape")
                            .font(.system(size: 28, weight: .bold))
                            .foregroundColor(gold)
                        Text("Ordner freigeben. Pruefen. Start druecken.")
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                        Text("Nur Dateien unmittelbar im ausgewaehlten Ordner werden in „RED Sortiert“ nach Typ abgelegt. Bestehende Unterordner bleiben unveraendert.")
                            .font(.callout)
                            .foregroundColor(.secondary)
                    }

                    Button { showsPicker = true } label: {
                        Label(organizer.folderName.isEmpty ? "Ordner freigeben" : "Anderen Ordner waehlen",
                              systemImage: "folder")
                            .frame(maxWidth: .infinity, minHeight: 48)
                    }
                    .buttonStyle(.bordered)
                    .tint(gold)
                    .disabled(organizer.busy)

                    if !organizer.folderName.isEmpty {
                        HStack(spacing: 12) {
                            Image(systemName: "checkmark.shield.fill")
                                .foregroundColor(gold)
                            VStack(alignment: .leading, spacing: 4) {
                                Text("Freigegebener Ordner")
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                                Text(organizer.folderName)
                                    .font(.headline)
                                    .lineLimit(2)
                            }
                            Spacer(minLength: 0)
                        }
                        .padding(14)
                        .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))
                    }

                    if organizer.busy {
                        ProgressView("Dateien verarbeiten …")
                            .tint(gold)
                    }

                    if let error = selectionError {
                        Text(error)
                            .font(.callout)
                            .foregroundColor(Color(red: 1, green: 0.6, blue: 0.6))
                    }

                    if !organizer.report.isEmpty {
                        Text(organizer.report)
                            .font(.subheadline)
                            .foregroundColor(.secondary)
                            .accessibilityIdentifier("redCleanStatus")
                    }

                    if !organizer.files.isEmpty {
                        VStack(alignment: .leading, spacing: 12) {
                            Text("Vorschau · \(organizer.files.count) Dateien")
                                .font(.headline)

                            ForEach(categoryCounts, id: \.key) { entry in
                                HStack(spacing: 10) {
                                    Image(systemName: "folder.fill")
                                        .foregroundColor(gold)
                                    Text(entry.key)
                                    Spacer()
                                    Text("\(entry.value)")
                                        .monospacedDigit()
                                        .foregroundColor(.secondary)
                                }
                                .font(.subheadline)
                            }

                            Divider().overlay(Color.white.opacity(0.08))

                            ForEach(Array(organizer.files.prefix(100))) { file in
                                HStack(spacing: 12) {
                                    Image(systemName: "doc")
                                        .foregroundColor(gold)
                                    VStack(alignment: .leading, spacing: 3) {
                                        Text(file.id)
                                            .font(.subheadline)
                                            .lineLimit(2)
                                        Text(ByteCountFormatter.string(fromByteCount: file.bytes, countStyle: .file))
                                            .font(.caption)
                                            .foregroundColor(.secondary)
                                    }
                                    Spacer(minLength: 4)
                                    Menu {
                                        ForEach(CleanCategory.names, id: \.self) { name in
                                            Button(name) {
                                                organizer.setCategory(name, for: file.id)
                                            }
                                        }
                                    } label: {
                                        HStack(spacing: 4) {
                                            Text(file.category)
                                                .lineLimit(1)
                                            Image(systemName: "chevron.down")
                                        }
                                        .font(.caption)
                                        .foregroundColor(gold)
                                    }
                                    .disabled(organizer.busy)
                                }
                                .padding(.vertical, 5)
                            }
                            if organizer.files.count > 100 {
                                Text("Weitere \\(organizer.files.count - 100) Dateien sind ebenfalls fuer die Sortierung vorgesehen.")
                                    .font(.caption)
                                    .foregroundColor(.secondary)
                            }
                        }
                        .padding(16)
                        .background(Color.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 16))

                        Button {
                            Task { await organizer.sort() }
                        } label: {
                            Label("Start · \(organizer.files.count) Dateien sortieren",
                                  systemImage: "play.fill")
                                .fontWeight(.semibold)
                                .frame(maxWidth: .infinity, minHeight: 52)
                        }
                        .buttonStyle(.borderedProminent)
                        .tint(gold)
                        .foregroundColor(.black)
                        .disabled(organizer.busy)
                        .accessibilityIdentifier("redCleanStart")
                    }

                    if organizer.canUndo {
                        Button {
                            Task { await organizer.undo() }
                        } label: {
                            Label("Letzte Sortierung rueckgaengig", systemImage: "arrow.uturn.backward")
                                .frame(maxWidth: .infinity, minHeight: 48)
                        }
                        .buttonStyle(.bordered)
                        .tint(gold)
                        .disabled(organizer.busy)
                    }

                    if organizer.files.contains(where: { $0.category == "Sonstiges" }) {
                        VStack(alignment: .leading, spacing: 10) {
                            Text("Optional: Jev-Vorschlaege")
                                .font(.headline)
                            Text("Nur wenn du „Jev fragen“ drueckst, werden bis zu 10 unklare DATEINAMEN an TypeSafe Jev gesendet. Niemals Dateiinhalte oder komplette Pfade. Jev ist nicht noetig, um zu sortieren.")
                                .font(.caption)
                                .foregroundColor(.secondary)
                            SecureField("Neuen Jev API-Schluessel eingeben", text: $jevKey)
                                .textContentType(.password)
                                .textInputAutocapitalization(.never)
                                .autocorrectionDisabled()
                                .padding(12)
                                .background(Color.white.opacity(0.07), in: RoundedRectangle(cornerRadius: 10))
                                .accessibilityIdentifier("redCleanJevKey")
                            Button("Jev fragen (Dateinamen senden)") {
                                Task { await organizer.suggestWithJev(apiKey: jevKey) }
                            }
                            .buttonStyle(.bordered)
                            .tint(gold)
                            .disabled(organizer.busy || jevKey.count < 16)
                        }
                        .padding(16)
                        .background(Color.white.opacity(0.055), in: RoundedRectangle(cornerRadius: 16))
                    }

                    Text("Keine automatische Aenderung beim Auswaehlen. Kein Loeschen. Namenskonflikte und schreibgeschuetzte iCloud-/Drittanbieterordner werden ohne Ueberschreiben behandelt. Rueckgaengig gilt nur in dieser Sitzung.")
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
                    Button("Fertig") {
                        jevKey = ""
                        dismiss()
                    }
                    .foregroundColor(gold)
                }
            }
            .sheet(isPresented: $showsPicker) {
                RedCleanFolderPicker { url in
                    selectionError = nil
                    jevKey = ""
                    do { try organizer.selectFolder(url) }
                    catch { selectionError = error.localizedDescription }
                }
            }
        }
        .navigationViewStyle(.stack)
        .preferredColorScheme(.dark)
        .onDisappear { jevKey = "" }
    }

    private var categoryCounts: [(key: String, value: Int)] {
        Dictionary(grouping: organizer.files, by: \.category)
            .map { (key: $0.key, value: $0.value.count) }
            .sorted { $0.key.localizedStandardCompare($1.key) == .orderedAscending }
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
