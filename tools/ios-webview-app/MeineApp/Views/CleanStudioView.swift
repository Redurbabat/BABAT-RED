import SwiftUI
import UniformTypeIdentifiers

/// Native iPhone experience: grant folder -> review -> Start -> Undo.
struct CleanStudioView: View {
    @Environment(\.dismiss) private var dismiss
    @StateObject private var organizer = FolderOrganizer()
    @State private var showFolderPicker = false
    @State private var showJev = false
    @State private var apiKey = ""
    @State private var errorMessage: String?

    private let graphite = Color(red: 0.035, green: 0.038, blue: 0.04)
    private let surface = Color(red: 0.085, green: 0.09, blue: 0.095)
    private let gold = Color(red: 0.82, green: 0.68, blue: 0.43)

    var body: some View {
        NavigationView {
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    VStack(alignment: .leading, spacing: 7) {
                        Label("BABAT RED · CLEAN STUDIO", systemImage: "folder.badge.gearshape")
                            .font(.caption.bold()).tracking(1.5).foregroundStyle(gold)
                        Text("Ordnung. Ein Fingertipp.")
                            .font(.system(size: 28, weight: .semibold, design: .rounded))
                            .foregroundStyle(Color(red: 0.96, green: 0.94, blue: 0.89))
                        Text("Ordner freigeben, Vorschau prüfen, Start drücken. Ohne automatische Löschungen.")
                            .font(.subheadline).foregroundStyle(.secondary)
                    }
                    folderCard
                    if !organizer.files.isEmpty { previewCard }
                    if organizer.canUndo { undoCard }
                    if !organizer.report.isEmpty {
                        Text(organizer.report)
                            .font(.footnote).foregroundStyle(.secondary)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .accessibilityIdentifier("cleanReport")
                    }
                    jevCard
                    Text("Dateien direkt im freigegebenen Ordner. Unterordner, versteckte Dateien und Verknüpfungen werden nicht angetastet. Einige iCloud- oder Drittanbieter-Ordner erlauben keine Verschiebung.")
                        .font(.caption).foregroundStyle(.secondary)
                }
                .padding(20)
            }
            .background(graphite)
            .navigationTitle("Dateien aufräumen")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button("Fertig") { apiKey = ""; dismiss() }.foregroundStyle(gold)
                }
            }
        }
        .navigationViewStyle(.stack)
        .preferredColorScheme(.dark)
        .fileImporter(isPresented: $showFolderPicker, allowedContentTypes: [.folder],
                      allowsMultipleSelection: false) { result in
            switch result {
            case .success(let urls):
                guard let selected = urls.first else { return }
                do { try organizer.selectFolder(selected) }
                catch { errorMessage = error.localizedDescription }
            case .failure(let error):
                errorMessage = error.localizedDescription
            }
        }
        .onDisappear { apiKey = "" }
        .alert("Ordnerzugriff", isPresented: Binding(
            get: { errorMessage != nil },
            set: { if !$0 { errorMessage = nil } }
        )) {
            Button("OK") { errorMessage = nil }
        } message: {
            Text(errorMessage ?? "Unbekannter Fehler")
        }
    }

    private var folderCard: some View {
        VStack(alignment: .leading, spacing: 15) {
            HStack(spacing: 11) {
                Image(systemName: "folder.fill").foregroundStyle(gold).font(.title2)
                VStack(alignment: .leading, spacing: 3) {
                    Text(organizer.folderName.isEmpty ? "Kein Ordner freigegeben" : organizer.folderName)
                        .font(.headline).lineLimit(1)
                    Text("Nur dieser Ordner wird verarbeitet.")
                        .font(.caption).foregroundStyle(.secondary)
                }
            }
            Button { showFolderPicker = true } label: {
                Label(organizer.folderName.isEmpty ? "Ordner freigeben" : "Anderen Ordner wählen",
                      systemImage: "folder.badge.plus")
                    .frame(maxWidth: .infinity).frame(minHeight: 48)
            }
            .buttonStyle(.bordered).tint(gold).disabled(organizer.busy)
        }
        .padding(18)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private var previewCard: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                VStack(alignment: .leading, spacing: 2) {
                    Text("Sortiervorschau").font(.headline)
                    Text("\(organizer.files.count) Dateien → RED Sortiert/<Kategorie>")
                        .font(.caption).foregroundStyle(.secondary)
                }
                Spacer()
                Button { organizer.refresh() } label: { Image(systemName: "arrow.clockwise") }
                    .disabled(organizer.busy)
                    .accessibilityLabel("Ordner erneut prüfen")
            }
            ForEach(organizer.files.prefix(60)) { file in
                HStack(spacing: 9) {
                    Image(systemName: "doc.text").foregroundStyle(gold)
                    Text(file.id).font(.subheadline).lineLimit(1)
                    Spacer(minLength: 4)
                    Menu {
                        ForEach(CleanCategory.names, id: \.self) { category in
                            Button(category) { organizer.setCategory(category, for: file.id) }
                        }
                    } label: {
                        Text(file.category).font(.caption.bold()).foregroundStyle(gold)
                    }
                    .disabled(organizer.busy)
                }
                Divider().overlay(.white.opacity(0.05))
            }
            if organizer.files.count > 60 {
                Text("Weitere \(organizer.files.count - 60) Dateien werden ebenfalls sortiert.")
                    .font(.caption).foregroundStyle(.secondary)
            }
            Button {
                Task { await organizer.sort() }
            } label: {
                HStack(spacing: 10) {
                    if organizer.busy { ProgressView().tint(.black) }
                    Image(systemName: "play.fill")
                    Text("Start · Automatisch sortieren")
                }
                .font(.headline)
                .frame(maxWidth: .infinity).frame(minHeight: 54)
            }
            .buttonStyle(.plain)
            .foregroundStyle(.black)
            .background(gold, in: RoundedRectangle(cornerRadius: 13))
            .disabled(organizer.busy)
            .accessibilityIdentifier("cleanStart")
        }
        .padding(18)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private var undoCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Letzte Sortierung").font(.headline)
            Button { Task { await organizer.undo() } } label: {
                Label("Verschiebungen rückgängig", systemImage: "arrow.uturn.backward")
                    .frame(maxWidth: .infinity).frame(minHeight: 48)
            }
            .buttonStyle(.bordered).tint(gold).disabled(organizer.busy)
        }
        .padding(18)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }

    private var jevCard: some View {
        VStack(alignment: .leading, spacing: 12) {
            Button { showJev.toggle() } label: {
                HStack {
                    Image(systemName: "brain.head.profile").foregroundStyle(gold)
                    Text("Jev AI · optional").font(.headline)
                    Spacer()
                    Image(systemName: showJev ? "chevron.up" : "chevron.down")
                }
            }
            .buttonStyle(.plain)
            if showJev {
                Text("Nur bei „Jev-Vorschläge“ werden bis zu zehn Dateinamen ohne Inhalte und Pfade an TypeSafe gesendet. Der Dienst benötigt Internet und kann kostenpflichtig sein.")
                    .font(.caption).foregroundStyle(.secondary)
                SecureField("Neuen Jev-API-Schlüssel einfügen", text: $apiKey)
                    .textContentType(.password)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .padding(12)
                    .background(graphite, in: RoundedRectangle(cornerRadius: 10))
                Button("Jev-Vorschläge holen") {
                    Task { await organizer.suggestWithJev(apiKey: apiKey) }
                }
                .disabled(organizer.busy || apiKey.count < 16)
                .buttonStyle(.bordered).tint(gold)
                Text("Den zuvor im Chat veröffentlichten API-Schlüssel widerrufen. Schlüssel werden nicht gespeichert.")
                    .font(.caption).foregroundStyle(.secondary)
            }
        }
        .padding(18)
        .background(surface, in: RoundedRectangle(cornerRadius: 18))
    }
}
