import SwiftUI
import UIKit

struct RootView: View {
    private let configurationResult = Result {
        try AppConfiguration.load()
    }

    var body: some View {
        Group {
            switch configurationResult {
            case .success(let configuration):
                WebContainerView(configuration: configuration)
            case .failure(let error):
                ConfigurationErrorView(message: error.localizedDescription)
            }
        }
        .preferredColorScheme(.dark)
        .statusBarHidden(false)
    }
}

private struct WebContainerView: View {
    @Environment(\.accessibilityReduceTransparency) private var reduceTransparency
    @Environment(\.sizeCategory) private var sizeCategory
    @StateObject private var connectivity = ConnectivityMonitor()
    @StateObject private var model: WebViewModel
    @State private var showCleanStudio = false
    @State private var showAppleHealth = false

    init(configuration: AppConfiguration) {
        _model = StateObject(
            wrappedValue: WebViewModel(configuration: configuration)
        )
    }

    // Match RED Morph web shell without introducing a second navigation model.
    private let ivory = Color(red: 0.95, green: 0.96, blue: 0.97)
    private let brand = Color(red: 0.937, green: 0.176, blue: 0.212)
    private let graphite = Color(red: 0.051, green: 0.063, blue: 0.078)

    var body: some View {
        ZStack {
            // Deliberately NOT ignoring the safe area: the website header must
            // sit below the Dynamic Island / status bar.
            WebsiteWebView(model: model, isConnected: connectivity.isConnected)

            if model.isLoading {
                VStack(spacing: 0) {
                    ProgressView(value: model.progress)
                        .progressViewStyle(.linear)
                        .tint(brand)
                    Spacer()
                }
                .allowsHitTesting(false)
                .transition(.opacity)
            }

            if let error = model.error {
                WebErrorView(error: error) {
                    model.reloadHome()
                }
            }
        }
        // The native tools take their OWN layout space below the website.
        // The RED website's existing five-tab navigation remains fully usable.
        // Unlike the old floating button, nothing covers its touch targets.
        .safeAreaInset(edge: .bottom, spacing: 0) {
            nativeTools
        }
        .background(graphite)
        .sheet(isPresented: $showCleanStudio) {
            CleanStudioView()
        }
        .sheet(isPresented: $showAppleHealth) {
            AppleHealthDashboard()
        }
        .onChange(of: connectivity.isConnected) { connected in
            model.connectivityChanged(isConnected: connected)
        }
    }

    private var nativeTools: some View {
        Group {
            if sizeCategory.isAccessibilityCategory {
                VStack(spacing: 6) { nativeToolActions }
            } else {
                HStack(spacing: 9) { nativeToolActions }
            }
        }
        .buttonStyle(RedNativeToolButtonStyle())
        .foregroundStyle(ivory)
        .padding(.horizontal, 14)
        .padding(.top, 8)
        .padding(.bottom, 6)
        .background {
            ZStack {
                graphite
                if !reduceTransparency {
                    Rectangle().fill(.regularMaterial)
                }
            }
            .overlay(alignment: .top) {
                Rectangle().fill(brand.opacity(0.34)).frame(height: 1)
            }
            .ignoresSafeArea(edges: .bottom)
        }
    }

    @ViewBuilder
    private var nativeToolActions: some View {
        if model.canGoBack && model.error == nil {
            Button {
                UISelectionFeedbackGenerator().selectionChanged()
                model.goBack()
            } label: {
                Image(systemName: "chevron.left")
                    .font(.system(size: 16, weight: .semibold))
                    .frame(minWidth: 46, minHeight: 46)
            }
            .accessibilityLabel("In der Webseite zurück")
            .accessibilityIdentifier("nativeBack")
        }

        Button {
            UISelectionFeedbackGenerator().selectionChanged()
            showCleanStudio = true
        } label: {
            Label("Dateien", systemImage: "folder")
                .font(.subheadline.weight(.semibold))
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity)
                .frame(minHeight: 46)
        }
        .accessibilityLabel("Dateien aufräumen")
        .accessibilityIdentifier("openCleanStudio")

        Button {
            UISelectionFeedbackGenerator().selectionChanged()
            showAppleHealth = true
        } label: {
            Label("Apple Health", systemImage: "heart.text.square")
                .font(.subheadline.weight(.semibold))
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity)
                .frame(minHeight: 46)
        }
        .accessibilityIdentifier("openAppleHealth")
    }

}

// iOS 15 compatible: tactile response only while pressed, no idle animation.
private struct RedNativeToolButtonStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .padding(.horizontal, 8)
            .background {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .fill(Color.white.opacity(configuration.isPressed ? 0.16 : 0.055))
            }
            .overlay {
                RoundedRectangle(cornerRadius: 12, style: .continuous)
                    .strokeBorder(Color.white.opacity(configuration.isPressed ? 0.3 : 0.12), lineWidth: 1)
            }
            .scaleEffect(reduceMotion ? 1 : (configuration.isPressed ? 0.97 : 1))
            .animation(reduceMotion ? nil : .spring(response: 0.24, dampingFraction: 0.82), value: configuration.isPressed)
    }
}

private struct ConfigurationErrorView: View {
    let message: String

    var body: some View {
        VStack(spacing: 18) {
            Image(systemName: "wrench.and.screwdriver.fill")
                .font(.system(size: 42))
                .foregroundStyle(Color(red: 0.53, green: 0.23, blue: 1))

            Text("App noch nicht konfiguriert")
                .font(.title2.bold())

            Text(message)
                .font(.body)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 28)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color(red: 0.043, green: 0.043, blue: 0.071))
        .ignoresSafeArea()
    }
}
