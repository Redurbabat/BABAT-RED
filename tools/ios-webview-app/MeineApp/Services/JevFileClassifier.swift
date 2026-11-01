import Foundation

/// Optional name-only classifier. No API request without the user's explicit action.
/// The new key exists only in the SwiftUI SecureField; never committed or persisted.
enum JevFileClassifier {
    static func suggest(fileName: String, key: String) async throws -> String? {
        guard fileName.count <= 240, key.count >= 16 else { return nil }
        var request = URLRequest(url: URL(string: "https://api.typesafe.ai/v1/systemone")!)
        request.httpMethod = "POST"
        request.timeoutInterval = 12
        request.setValue("Bearer \(key)", forHTTPHeaderField: "Authorization")
        request.setValue("application/json", forHTTPHeaderField: "Content-Type")
        let labels = CleanCategory.names
        let criteria = Dictionary(uniqueKeysWithValues:
            labels.map { ($0, "This filename belongs in the \($0) folder") })
        request.httpBody = try JSONSerialization.data(withJSONObject: [
            "model": "jev-latest",
            "state": "Filename: \(fileName). No contents or full paths supplied.",
            "questions": ["category": [
                "type": "choice",
                "instructions": "Choose a folder based only on the filename. Do not suggest deletion.",
                "criteria": criteria
            ]]
        ])
        let (data, response) = try await URLSession.shared.data(for: request)
        guard let http = response as? HTTPURLResponse, http.statusCode == 200, data.count < 65536 else {
            throw NSError(domain: "Jev", code: 1, userInfo: [
                NSLocalizedDescriptionKey: "Jev konnte die Anfrage nicht beantworten"
            ])
        }
        let json = try JSONSerialization.jsonObject(with: data) as? [String: Any]
        let answer = (json?["answers"] as? [String: Any])?["category"] as? [String: Any]
        guard let category = answer?["choice"] as? String, labels.contains(category) else { return nil }
        return category
    }
}
