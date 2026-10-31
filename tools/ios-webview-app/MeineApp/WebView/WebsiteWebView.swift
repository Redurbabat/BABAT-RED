import SwiftUI
import UIKit
import WebKit

struct WebsiteWebView: UIViewRepresentable {
    @ObservedObject var model: WebViewModel
    let isConnected: Bool

    func makeCoordinator() -> Coordinator {
        Coordinator(model: model)
    }

    func makeUIView(context: Context) -> WKWebView {
        let configuration = WKWebViewConfiguration()
        configuration.websiteDataStore = .default()
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true

        let webView = WKWebView(frame: .zero, configuration: configuration)
        webView.navigationDelegate = context.coordinator
        webView.uiDelegate = context.coordinator
        webView.allowsBackForwardNavigationGestures = true
        webView.allowsLinkPreview = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.isOpaque = false
        webView.backgroundColor = UIColor(
            red: 0.043,
            green: 0.043,
            blue: 0.071,
            alpha: 1
        )
        webView.scrollView.backgroundColor = webView.backgroundColor

        context.coordinator.observe(webView)
        model.attach(webView, isConnected: isConnected)
        return webView
    }

    func updateUIView(_ webView: WKWebView, context: Context) {
        context.coordinator.isConnected = isConnected
    }

    static func dismantleUIView(_ uiView: WKWebView, coordinator: Coordinator) {
        coordinator.stopObserving()
        uiView.navigationDelegate = nil
        uiView.uiDelegate = nil
    }

    final class Coordinator: NSObject, WKNavigationDelegate, WKUIDelegate {
        private let model: WebViewModel
        private var observations: [NSKeyValueObservation] = []
        var isConnected = true

        init(model: WebViewModel) {
            self.model = model
        }

        func observe(_ webView: WKWebView) {
            observations = [
                webView.observe(\.estimatedProgress, options: [.new]) {
                    [weak self] webView, _ in
                    DispatchQueue.main.async {
                        self?.model.updateProgress(webView.estimatedProgress)
                    }
                },
                webView.observe(\.isLoading, options: [.new]) {
                    [weak self] webView, _ in
                    DispatchQueue.main.async {
                        self?.model.updateLoading(webView.isLoading)
                    }
                },
                webView.observe(\.canGoBack, options: [.new]) {
                    [weak self] webView, _ in
                    DispatchQueue.main.async {
                        self?.model.updateCanGoBack(webView.canGoBack)
                    }
                },
            ]
        }

        func stopObserving() {
            observations.removeAll()
        }

        func webView(
            _ webView: WKWebView,
            decidePolicyFor navigationAction: WKNavigationAction,
            decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
        ) {
            guard navigationAction.targetFrame?.isMainFrame ?? true else {
                decisionHandler(.allow)
                return
            }

            guard let url = navigationAction.request.url else {
                decisionHandler(.cancel)
                return
            }

            if shouldLoadInsideApp(url) {
                decisionHandler(.allow)
                return
            }

            openExternally(url)
            decisionHandler(.cancel)
        }

        func webView(
            _ webView: WKWebView,
            createWebViewWith configuration: WKWebViewConfiguration,
            for navigationAction: WKNavigationAction,
            windowFeatures: WKWindowFeatures
        ) -> WKWebView? {
            guard let url = navigationAction.request.url else {
                return nil
            }

            if shouldLoadInsideApp(url) {
                webView.load(navigationAction.request)
            } else {
                openExternally(url)
            }
            return nil
        }

        func webView(
            _ webView: WKWebView,
            didFinish navigation: WKNavigation?
        ) {
            model.navigationFinished()
        }

        func webView(
            _ webView: WKWebView,
            didFail navigation: WKNavigation?,
            withError error: Error
        ) {
            model.navigationFailed(error)
        }

        func webView(
            _ webView: WKWebView,
            didFailProvisionalNavigation navigation: WKNavigation?,
            withError error: Error
        ) {
            model.navigationFailed(error)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.reload()
        }

        private func openExternally(_ url: URL) {
            guard UIApplication.shared.canOpenURL(url) else { return }
            UIApplication.shared.open(url)
        }

        private func shouldLoadInsideApp(_ url: URL) -> Bool {
            if model.configuration.isInternal(url) {
                return true
            }

            let localWebSchemes = ["about", "blob", "data", "javascript"]
            return localWebSchemes.contains(url.scheme?.lowercased() ?? "")
        }
    }
}
