import Foundation

struct AppConfiguration {
    let websiteURL: URL
    let internalHosts: Set<String>

    static func load(bundle: Bundle = .main) throws -> AppConfiguration {
        guard let rawURL = bundle.object(
            forInfoDictionaryKey: "WebsiteURL"
        ) as? String else {
            throw AppConfigurationError.missingWebsiteURL
        }

        let trimmedURL = rawURL.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !trimmedURL.contains("HIER-MEINE-WEBSITE") else {
            throw AppConfigurationError.placeholderWebsiteURL
        }

        guard
            let url = URL(string: trimmedURL),
            url.scheme?.lowercased() == "https",
            let host = url.host?.lowercased(),
            !host.isEmpty
        else {
            throw AppConfigurationError.invalidWebsiteURL
        }

        let additionalHosts = (
            bundle.object(forInfoDictionaryKey: "AdditionalInternalHosts")
                as? [String] ?? []
        )
        .map {
            $0.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        }
        .filter { !$0.isEmpty }

        return AppConfiguration(
            websiteURL: url,
            internalHosts: Set([host] + additionalHosts)
        )
    }

    func isInternal(_ url: URL) -> Bool {
        guard
            url.scheme?.lowercased() == "https",
            let candidateHost = url.host?.lowercased()
        else {
            return false
        }

        return internalHosts.contains { allowedHost in
            candidateHost == allowedHost ||
                candidateHost.hasSuffix("." + allowedHost)
        }
    }
}

enum AppConfigurationError: LocalizedError {
    case missingWebsiteURL
    case placeholderWebsiteURL
    case invalidWebsiteURL

    var errorDescription: String? {
        switch self {
        case .missingWebsiteURL:
            return "Der Eintrag WebsiteURL fehlt in der Info.plist."
        case .placeholderWebsiteURL:
            return """
            Trage zuerst deine echte HTTPS-Adresse ein. Unter Windows geht das \
            mit configure.ps1; danach kann der macOS-Cloud-Build gestartet werden.
            """
        case .invalidWebsiteURL:
            return "WebsiteURL muss eine vollständige HTTPS-Adresse sein."
        }
    }
}
