import Combine
import Foundation
import WebKit

final class WebViewModel: ObservableObject {
    @Published private(set) var progress = 0.0
    @Published private(set) var isLoading = false
    @Published private(set) var canGoBack = false
    @Published private(set) var error: WebViewError?

    let configuration: AppConfiguration

    private weak var webView: WKWebView?
    private var isConnected = true

    init(configuration: AppConfiguration) {
        self.configuration = configuration
    }

    func attach(_ webView: WKWebView, isConnected: Bool) {
        self.webView = webView
        self.isConnected = isConnected

        if isConnected {
            loadHome(in: webView)
        } else {
            showOfflineError()
        }
    }

    func reloadHome() {
        guard isConnected else {
            showOfflineError()
            return
        }

        error = nil
        guard let webView else { return }
        loadHome(in: webView)
    }

    func goBack() {
        webView?.goBack()
    }

    func connectivityChanged(isConnected: Bool) {
        self.isConnected = isConnected

        if !isConnected {
            showOfflineError()
        } else if error == .offline {
            reloadHome()
        }
    }

    func updateProgress(_ value: Double) {
        progress = value
    }

    func updateLoading(_ value: Bool) {
        isLoading = value
        if !value {
            progress = 1
        }
    }

    func updateCanGoBack(_ value: Bool) {
        canGoBack = value
    }

    func navigationFinished() {
        error = nil
    }

    func navigationFailed(_ error: Error) {
        let nsError = error as NSError
        if (
            nsError.domain == NSURLErrorDomain &&
                nsError.code == NSURLErrorCancelled
        ) {
            return
        }

        let offlineCodes = [
            NSURLErrorNotConnectedToInternet,
            NSURLErrorNetworkConnectionLost,
            NSURLErrorTimedOut,
            NSURLErrorCannotFindHost,
            NSURLErrorCannotConnectToHost,
            NSURLErrorDNSLookupFailed,
        ]

        if !isConnected ||
            (
                nsError.domain == NSURLErrorDomain &&
                    offlineCodes.contains(nsError.code)
            ) {
            showOfflineError()
            return
        }

        self.error = .loadFailed
    }

    private func loadHome(in webView: WKWebView) {
        let request = URLRequest(
            url: configuration.websiteURL,
            cachePolicy: .useProtocolCachePolicy,
            timeoutInterval: 30
        )
        webView.load(request)
    }

    private func showOfflineError() {
        error = .offline
        isLoading = false
    }
}

enum WebViewError: Equatable {
    case offline
    case loadFailed

    var title: String {
        switch self {
        case .offline:
            return "Keine Internetverbindung"
        case .loadFailed:
            return "Website nicht erreichbar"
        }
    }

    var message: String {
        switch self {
        case .offline:
            return """
            Prüfe WLAN oder mobile Daten und versuche es anschließend erneut.
            """
        case .loadFailed:
            return """
            Die Website konnte nicht geladen werden. Bitte versuche es gleich \
            noch einmal.
            """
        }
    }
}
