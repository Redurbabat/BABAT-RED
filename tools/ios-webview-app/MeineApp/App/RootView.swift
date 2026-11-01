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
        .statusBarHidden(true)
    }
}

private struct WebContainerView: View {
    @StateObject private var connectivity = ConnectivityMonitor()
    @State private var showCleanStudio = false
    @StateObject private var model: WebViewModel
    @State private var showsRedClean = false

    init(configuration: AppConfiguration) {
        _model = StateObject(
            wrappedValue: WebViewModel(configuration: configuration)
        )
    }

    var body: some View {
        ZStack {
            WebsiteWebView(
                model: model,
                isConnected: connectivity.isConnected
            )
            .ignoresSafeArea()

            if model.isLoading {
                VStack(spacing: 0) {
                    ProgressView(value: model.progress)
                        .progressViewStyle(.linear)
                        .tint(Color(red: 0.53, green: 0.23, blue: 1))
                    Spacer()
                }
                .ignoresSafeArea(edges: .top)
                .transition(.opacity)
            }

            if let error = model.error {
                WebErrorView(error: error) {
                    model.reloadHome()
                }
            }

            // Native Dateien-Funktion, auch ohne erreichbare Website verfuegbar.
            VStack {
                Spacer()
                HStack(spacing: 12) {
                    // Native folder organizer works even when the hosted website is offline.
            VStack {
                Spacer()
                HStack {
                    Spacer()
                    Button { showCleanStudio = true } label: {
                        Label("Aufräumen", systemImage: "folder.badge.gearshape")
                            .font(.system(size: 14, weight: .semibold))
                            .padding(.horizontal, 15)
                            .frame(height: 48)
                            .background(.ultraThinMaterial, in: Capsule())
                            .foregroundStyle(Color(red: 0.9, green: 0.78, blue: 0.53))
                            .shadow(color: .black.opacity(0.3), radius: 12, y: 5)
                    }
                    .accessibilityLabel("Dateien aufräumen")
                    .accessibilityIdentifier("openCleanStudio")
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 12)
            }

            if model.canGoBack && model.error == nil {
                        Button(action: model.goBack) {
                            Image(systemName: "chevron.backward")
                                .font(.system(size: 18, weight: .semibold))
                                .frame(width: 48, height: 48)
                                .background(.ultraThinMaterial, in: Circle())
                                .foregroundStyle(.white)
                        }
                        .accessibilityLabel("Zurueck")
                    }
                    Spacer()
                    Button { showsRedClean = true } label: {
                        Label("Clean", systemImage: "folder.badge.gearshape")
                            .font(.system(size: 14, weight: .semibold))
                            .padding(.horizontal, 16)
                            .frame(height: 48)
                            .background(.ultraThinMaterial, in: Capsule())
                            .foregroundStyle(.white)
                    }
                    .accessibilityLabel("RED Clean: iPhone-Dateien sortieren")
                    .accessibilityIdentifier("redCleanOpen")
                }
                .padding(.horizontal, 16)
                .padding(.bottom, 12)
            }
        }
        .background(Color(red: 0.043, green: 0.043, blue: 0.071))
        .sheet(isPresented: $showsRedClean) {
            RedCleanView()
        }
        .onChange(of: connectivity.isConnected) { connected in
            model.connectivityChanged(isConnected: connected)
        }
        .sheet(isPresented: $showCleanStudio) {
            CleanStudioView()
        }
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
