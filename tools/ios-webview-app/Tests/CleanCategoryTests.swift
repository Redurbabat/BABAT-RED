import Foundation

@main
struct CleanCategoryTests {
    static func main() {
        let samples: [(String, String)] = [
            ("Rechnung.PDF", "PDF"), ("Zeichnung.pptx", "Präsentationen"),
            ("vertrag.docx", "Dokumente"), ("ferien.HEIC", "Bilder"),
            ("Video.mov", "Videos"), ("musik.mp3", "Musik"),
            ("excel.xlsx", "Tabellen"), ("archiv.zip", "Archive"),
            ("app.tsx", "Programmcode"), ("unbekannt", "Sonstiges"),
        ]
        for (name, expected) in samples {
            precondition(CleanCategory.detect(name) == expected, "Falsche Kategorie für \(name)")
        }
        print("10 Clean-Studio-Kategorie-Tests erfolgreich")
    }
}
