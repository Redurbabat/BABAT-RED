import Foundation

/// Local extension-based classification. No network, deletion, or AI needed.
enum CleanCategory {
    static let names = ["PDF", "Dokumente", "Präsentationen", "Tabellen", "Bilder",
                        "Videos", "Musik", "Archive", "Programmcode", "Sonstiges"]

    static func detect(_ filename: String) -> String {
        switch (filename as NSString).pathExtension.lowercased() {
        case "pdf": return "PDF"
        case "doc", "docx", "txt", "rtf", "odt", "pages", "md": return "Dokumente"
        case "ppt", "pptx", "key", "odp": return "Präsentationen"
        case "xls", "xlsx", "csv", "numbers", "ods": return "Tabellen"
        case "png", "jpg", "jpeg", "heic", "gif", "webp", "svg", "tif", "tiff": return "Bilder"
        case "mp4", "mov", "m4v", "avi", "mkv", "webm": return "Videos"
        case "mp3", "m4a", "wav", "flac", "aac", "ogg": return "Musik"
        case "zip", "7z", "rar", "tar", "gz": return "Archive"
        case "py", "js", "jsx", "ts", "tsx", "html", "css", "json", "swift", "kt", "dart", "sql": return "Programmcode"
        default: return "Sonstiges"
        }
    }
}
