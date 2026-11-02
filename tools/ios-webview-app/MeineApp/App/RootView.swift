import SwiftUI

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
    @StateObject private var connectivity = ConnectivityMonitor()
    @StateObject private var model: WebViewModel
    @State private var showCleanStudio = false
    @State private var showAppleHealth = false

    init(configuration: AppConfiguration) {
        _model = StateObject(
            wrappedValue: WebViewModel(configuration: configuration)
        )
    }

    private let ivory = Color(red: 0.96, green: 0.95, blue: 0.92)
    private let gold = Color(red: 0.84, green: 0.72, blue: 0.51)
    private let graphite = Color(red: 0.05, green: 0.06, blue: 0.066)

    var body: some View {
        ZStack {
            // Deliberately NOT ignoring the safe area: the website header must
            // sit below the Dynamic Island / status bar.
            WebsiteWebView(model: model, isConnected: connectivity.isConnected)

            if model.isLoading {
                VStack(spacing: 0) {
                    ProgressView(value: model.progress)
                        .progressViewStyle(.linear)
                        .tint(gold)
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
        VStack(spacing: 7) {
            // A quiet physical handle visually links the native tool shelf
            // to the two-level web dock without covering any web touch area.
            Capsule()
                .fill(gold.opacity(0.62))
                .frame(width: 42, height: 3)
                .accessibilityHidden(true)

            HStack(spacing: 8) {
                if model.canGoBack && model.error == nil {
                    Button(action: model.goBack) {
                        Image(systemName: "chevron.left")
                            .font(.system(size: 16, weight: .semibold))
                            .frame(width: 44, height: 46)
                            .background(ivory.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
                    }
                    .accessibilityLabel("In der Webseite zurück")
                    .accessibilityIdentifier("nativeBack")
                }

                Button { showCleanStudio = true } label: {
                    Label("Dateien", systemImage: "folder.fill")
                        .font(.system(size: 13, weight: .semibold, design: .rounded))
                        .frame(maxWidth: .infinity)
                        .frame(minHeight: 46)
                        .background(ivory.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
                }
                .accessibilityLabel("Dateien aufräumen")
                .accessibilityIdentifier("openCleanStudio")

                Button { showAppleHealth = true } label: {
                    Label("Apple Health", systemImage: "heart.text.square.fill")
                        .font(.system(size: 13, weight: .semibold, design: .rounded))
                        .frame(maxWidth: .infinity)
                        .frame(minHeight: 46)
                        .background(ivory.opacity(0.07), in: RoundedRectangle(cornerRadius: 14))
                }
                .accessibilityIdentifier("openAppleHealth")
            }
            .buttonStyle(.plain)
            .foregroundStyle(ivory)
            .padding(8)
            .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 23, style: .continuous))
            .overlay {
                RoundedRectangle(cornerRadius: 23, style: .continuous)
                    .strokeBorder(ivory.opacity(0.14), lineWidth: 1)
            }
            .shadow(color: .black.opacity(0.22), radius: 20, y: 7)
        }
        .padding(.horizontal, 12)
        .padding(.top, 6)
        .padding(.bottom, 8)
        .background(graphite.opacity(0.94))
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
