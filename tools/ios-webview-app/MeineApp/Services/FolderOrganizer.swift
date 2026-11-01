import Foundation
import Combine

struct CleanFile: Identifiable, Sendable {
    let id: String // filename only, never an arbitrary user-supplied path
    let bytes: Int64
    var category: String
}
private struct CleanMove: Sendable {
    let oldURL: URL
    let newURL: URL
}
private struct MoveBatch: Sendable {
    let moved: [CleanMove]
    let skipped: Int
    let errors: [String]
}

/// Works only inside a directory explicitly granted through the iOS Files picker.
/// Moves are one-shot after a deliberate Start tap; never delete or overwrite.
@MainActor
final class FolderOrganizer: ObservableObject {
    @Published private(set) var folderName = ""
    @Published private(set) var files: [CleanFile] = []
    @Published private(set) var report = ""
    @Published private(set) var busy = false
    @Published private(set) var canUndo = false

    private var folderURL: URL?
    private var securityScopeActive = false
    private var lastMoves: [CleanMove] = []

    deinit {
        if securityScopeActive { folderURL?.stopAccessingSecurityScopedResource() }
    }

    func selectFolder(_ url: URL) throws {
        guard !busy else { return }
        let granted = url.startAccessingSecurityScopedResource()
        guard granted || url.path.hasPrefix(NSHomeDirectory() + "/") else {
            throw NSError(domain: "REDClean", code: 1, userInfo: [
                NSLocalizedDescriptionKey: "Kein Zugriff. Bitte den Ordner über Dateien erneut freigeben."
            ])
        }
        if securityScopeActive { folderURL?.stopAccessingSecurityScopedResource() }
        folderURL = url
        securityScopeActive = granted
        folderName = url.lastPathComponent
        lastMoves = []
        canUndo = false
        refresh()
    }

    func refresh() {
        guard !busy, let folderURL else { return }
        do {
            files = try Self.listFiles(in: folderURL).map { url in
                CleanFile(id: url.lastPathComponent,
                          bytes: Int64((try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize) ?? 0),
                          category: CleanCategory.detect(url.lastPathComponent))
            }
            report = "\(files.count) Dateien geprüft. Noch nichts verschoben."
        } catch {
            files = []
            report = "Ordner konnte nicht gelesen werden: \(error.localizedDescription)"
        }
    }

    func setCategory(_ category: String, for filename: String) {
        guard !busy, CleanCategory.names.contains(category),
              let index = files.firstIndex(where: { $0.id == filename }) else { return }
        files[index].category = category
    }

    func sort() async {
        guard !busy, let folderURL, !files.isEmpty else { return }
        busy = true
        let selected = files
        let batch = await Task.detached(priority: .userInitiated) {
            Self.performSort(folder: folderURL, selected: selected)
        }.value
        lastMoves = batch.moved
        canUndo = !lastMoves.isEmpty
        report = "\(batch.moved.count) sortiert · \(batch.skipped) übersprungen"
        if !batch.errors.isEmpty { report += "\n" + batch.errors.joined(separator: "\n") }
        busy = false
        let result = report
        refresh()
        report = result
    }

    func undo() async {
        guard !busy, let folderURL, !lastMoves.isEmpty else { return }
        busy = true
        let previous = lastMoves
        let batch = await Task.detached(priority: .userInitiated) {
            Self.performUndo(folder: folderURL, moves: previous)
        }.value
        lastMoves = batch.moved
        canUndo = !lastMoves.isEmpty
        report = "\(previous.count - lastMoves.count) Dateien zurückverschoben."
        if !batch.errors.isEmpty { report += "\n" + batch.errors.joined(separator: "\n") }
        busy = false
        let result = report
        refresh()
        report = result
    }

    func suggestWithJev(apiKey: String) async {
        guard !busy, apiKey.count >= 16 else { report = "Bitte einen neuen Jev-API-Schlüssel eingeben."; return }
        // Privacy and cost: send ONLY up to ten unclear filenames on explicit tap.
        let unknown = Array(files.filter { $0.category == "Sonstiges" }.prefix(10))
        guard !unknown.isEmpty else { report = "Keine unklaren Dateien vorhanden."; return }
        busy = true
        var accepted = 0
        for file in unknown {
            do {
                if let choice = try await JevFileClassifier.suggest(fileName: file.id, key: apiKey),
                   CleanCategory.names.contains(choice),
                   let index = files.firstIndex(where: { $0.id == file.id }) {
                    files[index].category = choice
                    accepted += 1
                }
            } catch {
                report = "Jev nicht erreichbar oder API-Schlüssel ungültig. Keine Dateien verändert."
                busy = false
                return
            }
        }
        report = "Jev: \(accepted) Vorschläge. Zum Verschieben noch Start drücken."
        busy = false
    }

    nonisolated private static func listFiles(in directory: URL) throws -> [URL] {
        let urls = try FileManager.default.contentsOfDirectory(at: directory,
            includingPropertiesForKeys: [.isRegularFileKey, .isSymbolicLinkKey],
            options: [.skipsHiddenFiles])
        return Array(urls.filter { url in
            let attributes = try? url.resourceValues(forKeys: [.isRegularFileKey, .isSymbolicLinkKey])
            return attributes?.isRegularFile == true && attributes?.isSymbolicLink != true
                && !url.lastPathComponent.hasPrefix(".")
        }.sorted { $0.lastPathComponent.localizedStandardCompare($1.lastPathComponent) == .orderedAscending }
            )
    }

    /// File coordination protects access to Files providers (iCloud, on-device folders).
    nonisolated private static func move(_ source: URL, to destination: URL) throws {
        var coordinationError: NSError?
        var operationError: Error?
        NSFileCoordinator(filePresenter: nil).coordinate(
            writingItemAt: source, options: .forMoving,
            writingItemAt: destination, options: [],
            error: &coordinationError
        ) { coordinatedSource, coordinatedDestination in
            do {
                guard !FileManager.default.fileExists(atPath: coordinatedDestination.path) else {
                    throw NSError(domain: "REDClean", code: 2, userInfo: [
                        NSLocalizedDescriptionKey: "Zieldatei bereits vorhanden"
                    ])
                }
                try FileManager.default.moveItem(at: coordinatedSource, to: coordinatedDestination)
            } catch { operationError = error }
        }
        if let error = coordinationError { throw error }
        if let error = operationError { throw error }
    }

    nonisolated private static func safeDirectory(_ url: URL) -> Bool {
        guard FileManager.default.fileExists(atPath: url.path) else { return true }
        let info = try? url.resourceValues(forKeys: [.isSymbolicLinkKey, .isDirectoryKey])
        return info?.isSymbolicLink == false && info?.isDirectory == true
    }

    nonisolated private static func performSort(folder: URL, selected: [CleanFile]) -> MoveBatch {
        let output = folder.appendingPathComponent("RED Sortiert", isDirectory: true)
        var moves: [CleanMove] = []
        var skipped = 0
        var errors: [String] = []
        let available = Set((try? listFiles(in: folder).map(\.lastPathComponent)) ?? [])
        for file in selected {
            guard file.id == URL(fileURLWithPath: file.id).lastPathComponent,
                  available.contains(file.id), CleanCategory.names.contains(file.category) else {
                skipped += 1
                continue
            }
            let source = folder.appendingPathComponent(file.id)
            let destinationFolder = output.appendingPathComponent(file.category, isDirectory: true)
            let destination = destinationFolder.appendingPathComponent(file.id)
            let sourceInfo = try? source.resourceValues(forKeys: [.isRegularFileKey, .isSymbolicLinkKey])
            guard sourceInfo?.isRegularFile == true, sourceInfo?.isSymbolicLink != true,
                  safeDirectory(output), safeDirectory(destinationFolder),
                  !FileManager.default.fileExists(atPath: destination.path) else {
                skipped += 1
                continue
            }
            do {
                try FileManager.default.createDirectory(at: destinationFolder, withIntermediateDirectories: true)
                try move(source, to: destination)
                moves.append(CleanMove(oldURL: source, newURL: destination))
            } catch {
                skipped += 1
                if errors.count < 3 { errors.append("\(file.id): \(error.localizedDescription)") }
            }
        }
        return MoveBatch(moved: moves, skipped: skipped, errors: errors)
    }

    nonisolated private static func performUndo(folder: URL, moves: [CleanMove]) -> MoveBatch {
        var remaining: [CleanMove] = []
        var errors: [String] = []
        let output = folder.appendingPathComponent("RED Sortiert", isDirectory: true)
        for entry in moves.reversed() {
            guard entry.oldURL.deletingLastPathComponent().standardizedFileURL == folder.standardizedFileURL,
                  entry.newURL.standardizedFileURL.path.hasPrefix(output.standardizedFileURL.path + "/"),
                  !FileManager.default.fileExists(atPath: entry.oldURL.path) else {
                remaining.append(entry)
                continue
            }
            do { try move(entry.newURL, to: entry.oldURL) }
            catch {
                remaining.append(entry)
                if errors.count < 3 { errors.append(error.localizedDescription) }
            }
        }
        return MoveBatch(moved: remaining, skipped: 0, errors: errors)
    }
}
