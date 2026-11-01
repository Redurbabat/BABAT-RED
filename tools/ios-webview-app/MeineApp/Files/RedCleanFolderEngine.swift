import Foundation

/// Sortiert ausschliesslich direkt enthaltene, regulaere Dateien eines vom
/// Benutzer ueber den iOS-Ordnerdialog freigegebenen Ordners.
/// Keine rekursive Suche, keine Loeschung, keine Cloud-API.
struct RedCleanPlanItem: Identifiable {
    let id = UUID()
    let source: URL
    let category: String

    var name: String { source.lastPathComponent }
}

struct RedCleanMove {
    let original: URL
    let destination: URL
}

struct RedCleanResult {
    let moved: [RedCleanMove]
    let errors: [String]
}

enum RedCleanFolderEngine {
    static func preview(folder: URL) throws -> [RedCleanPlanItem] {
        let manager = FileManager.default
        let files = try manager.contentsOfDirectory(
            at: folder,
            includingPropertiesForKeys: [.isRegularFileKey, .isSymbolicLinkKey, .isHiddenKey],
            options: [.skipsHiddenFiles]
        )
        return try files.compactMap { url -> RedCleanPlanItem? in
            let info = try url.resourceValues(forKeys: [
                .isRegularFileKey, .isSymbolicLinkKey, .isHiddenKey
            ])
            guard info.isRegularFile == true,
                  info.isSymbolicLink != true,
                  info.isHidden != true,
                  !ignoredNames.contains(url.lastPathComponent.lowercased()),
                  !temporaryExtensions.contains(url.pathExtension.lowercased()) else {
                return nil
            }
            return RedCleanPlanItem(source: url, category: category(for: url))
        }.sorted {
            $0.name.localizedStandardCompare($1.name) == .orderedAscending
        }
    }

    static func sort(folder: URL, plan: [RedCleanPlanItem]) -> RedCleanResult {
        let manager = FileManager.default
        let root = folder.standardizedFileURL
        var moved: [RedCleanMove] = []
        var errors: [String] = []

        for item in plan {
            let source = item.source.standardizedFileURL
            // Nur Dateien im direkt freigegebenen Ordner sind zulaessig.
            guard source.deletingLastPathComponent().standardizedFileURL == root,
                  !source.hasDirectoryPath,
                  !source.lastPathComponent.hasPrefix(".") else {
                errors.append("\(item.name): ausserhalb des freigegebenen Ordners")
                continue
            }

            do {
                let properties = try source.resourceValues(forKeys: [
                    .isRegularFileKey, .isSymbolicLinkKey
                ])
                guard properties.isRegularFile == true, properties.isSymbolicLink != true else {
                    errors.append("\(item.name): keine regulaere Datei")
                    continue
                }

                // Nicht dem Dateinamen vertrauen: Kategorie erneut ableiten.
                let folderName = category(for: source)
                let targetFolder = root.appendingPathComponent(folderName, isDirectory: true)
                try manager.createDirectory(
                    at: targetFolder,
                    withIntermediateDirectories: true,
                    attributes: nil
                )
                let target = try availableDestination(for: source, in: targetFolder)
                try manager.moveItem(at: source, to: target)
                moved.append(RedCleanMove(original: source, destination: target))
            } catch {
                errors.append("\(item.name): \(error.localizedDescription)")
            }
        }
        return RedCleanResult(moved: moved, errors: errors)
    }

    static func undo(_ moves: [RedCleanMove]) -> RedCleanResult {
        let manager = FileManager.default
        var restored: [RedCleanMove] = []
        var errors: [String] = []

        for move in moves.reversed() {
            do {
                guard !manager.fileExists(atPath: move.original.path) else {
                    errors.append("\(move.original.lastPathComponent): Ziel bereits belegt")
                    continue
                }
                try manager.moveItem(at: move.destination, to: move.original)
                restored.append(move)
            } catch {
                errors.append("\(move.original.lastPathComponent): \(error.localizedDescription)")
            }
        }
        return RedCleanResult(moved: restored, errors: errors)
    }

    private static func availableDestination(for source: URL, in folder: URL) throws -> URL {
        let manager = FileManager.default
        let ext = source.pathExtension
        let stem = source.deletingPathExtension().lastPathComponent

        for index in 0..<10000 {
            let filename = index == 0
                ? source.lastPathComponent
                : "\(stem) (\(index + 1))" + (ext.isEmpty ? "" : ".\(ext)")
            let target = folder.appendingPathComponent(filename, isDirectory: false)
            if !manager.fileExists(atPath: target.path) { return target }
        }
        throw NSError(
            domain: "RedClean", code: 1,
            userInfo: [NSLocalizedDescriptionKey: "Zu viele gleichnamige Dateien"]
        )
    }

    private static let ignoredNames: Set<String> = [
        ".ds_store", "desktop.ini", "thumbs.db"
    ]
    private static let temporaryExtensions: Set<String> = [
        "tmp", "part", "partial", "download", "crdownload", "lock", "icloud"
    ]

    private static func category(for file: URL) -> String {
        let name = file.lastPathComponent.lowercased()
        let ext = file.pathExtension.lowercased()

        if name.contains("screenshot") || name.contains("bildschirmfoto") {
            return "Screenshots"
        }
        switch ext {
        case "pdf": return "PDF"
        case "doc", "docx", "pages", "rtf", "odt": return "Dokumente"
        case "xls", "xlsx", "numbers", "csv", "ods": return "Tabellen"
        case "ppt", "pptx", "key": return "Praesentationen"
        case "jpg", "jpeg", "png", "heic", "gif", "webp", "tiff", "svg", "raw": return "Bilder"
        case "mov", "mp4", "m4v", "avi", "mkv", "webm": return "Videos"
        case "m4a", "mp3", "wav", "aac", "flac", "ogg": return "Audio"
        case "zip", "rar", "7z", "tar", "gz": return "Archive"
        case "txt", "md", "epub", "mobi": return "Texte und Buecher"
        case "swift", "js", "ts", "tsx", "jsx", "py", "html", "css", "json", "xml": return "Code"
        default: return "Sonstige Dateien"
        }
    }
}
