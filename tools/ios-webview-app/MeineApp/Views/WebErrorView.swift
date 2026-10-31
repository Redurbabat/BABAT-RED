import SwiftUI

struct WebErrorView: View {
    let error: WebViewError
    let retry: () -> Void

    var body: some View {
        VStack(spacing: 18) {
            Image(
                systemName: error == .offline
                    ? "wifi.slash"
                    : "exclamationmark.icloud.fill"
            )
            .font(.system(size: 44))
            .foregroundStyle(Color(red: 0.53, green: 0.23, blue: 1))

            Text(error.title)
                .font(.title2.bold())

            Text(error.message)
                .font(.body)
                .foregroundStyle(.secondary)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 28)

            Button("Erneut versuchen", action: retry)
                .buttonStyle(.borderedProminent)
                .tint(Color(red: 0.53, green: 0.23, blue: 1))
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(.ultraThinMaterial)
        .ignoresSafeArea()
    }
}
