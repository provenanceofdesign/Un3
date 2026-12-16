import SwiftUI
import WebKit

@main
struct UnwrittenApp: App {
    var body: some Scene {
        WindowGroup {
            ArtView()
                .ignoresSafeArea()
                .background(Color.black)
        }
        #if os(macOS)
        .defaultSize(width: 1440, height: 900)
        #endif
    }
}

/// Shared setup for the web view that runs the bundled app (web/index.html).
enum ArtWeb {
    static func make(coordinator: ArtCoordinator) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()          // keeps Masterpieces (localStorage) between launches
        config.mediaTypesRequiringUserActionForPlayback = []
        #if os(iOS)
        config.allowsInlineMediaPlayback = true
        #endif
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = coordinator
        web.uiDelegate = coordinator
        #if os(iOS)
        web.isOpaque = false
        web.backgroundColor = .black
        web.scrollView.backgroundColor = .black
        web.scrollView.contentInsetAdjustmentBehavior = .never   // let the page use env(safe-area-inset-*)
        web.scrollView.bounces = false
        #else
        web.setValue(false, forKey: "drawsBackground")
        #endif
        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web") {
            var comps = URLComponents(url: url, resolvingAgainstBaseURL: false)!
            comps.query = "nosplash"
            web.loadFileURL(comps.url ?? url, allowingReadAccessTo: url.deletingLastPathComponent())
        }
        return web
    }
}

final class ArtCoordinator: NSObject, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    // Links that leave the app (e.g. font licences) open in the browser.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, preferences: WKWebpagePreferences, decisionHandler: @escaping (WKNavigationActionPolicy, WKWebpagePreferences) -> Void) {
        if action.shouldPerformDownload { decisionHandler(.download, preferences); return }
        if let url = action.request.url, url.scheme == "http" || url.scheme == "https", action.navigationType == .linkActivated {
            #if os(iOS)
            UIApplication.shared.open(url)
            #else
            NSWorkspace.shared.open(url)
            #endif
            decisionHandler(.cancel, preferences); return
        }
        decisionHandler(.allow, preferences)
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) { download.delegate = self }
    func webView(_ webView: WKWebView, navigationResponse: WKNavigationResponse, didBecome download: WKDownload) { download.delegate = self }

    #if os(macOS)
    // File pickers in the page (Restore from backup, Open an image): on the Mac a web view shows no picker unless the app does.
    // NOT YET VERIFIED ON A MAC: added 2026-12-16 with the storage work, to be checked at the next native build.
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.canChooseDirectories = false
        panel.canChooseFiles = true
        panel.begin { response in completionHandler(response == .OK ? panel.urls : nil) }
    }
    #endif

    // "Save PNG" and other exports: write to a temp file, then hand it to the share sheet / Downloads.
    private var pending: [ObjectIdentifier: URL] = [:]
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        #if os(iOS)
        let dir = FileManager.default.temporaryDirectory
        #else
        let dir = FileManager.default.urls(for: .downloadsDirectory, in: .userDomainMask).first ?? FileManager.default.temporaryDirectory
        #endif
        var url = dir.appendingPathComponent(suggestedFilename)
        var n = 1
        while FileManager.default.fileExists(atPath: url.path) {
            let base = (suggestedFilename as NSString).deletingPathExtension, ext = (suggestedFilename as NSString).pathExtension
            url = dir.appendingPathComponent("\(base) \(n).\(ext)"); n += 1
        }
        pending[ObjectIdentifier(download)] = url
        completionHandler(url)
    }
    func downloadDidFinish(_ download: WKDownload) {
        guard let url = pending.removeValue(forKey: ObjectIdentifier(download)) else { return }
        #if os(iOS)
        DispatchQueue.main.async {
            guard let root = UIApplication.shared.connectedScenes.compactMap({ ($0 as? UIWindowScene)?.keyWindow }).first?.rootViewController else { return }
            let share = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            share.popoverPresentationController?.sourceView = root.view
            share.popoverPresentationController?.sourceRect = CGRect(x: root.view.bounds.midX, y: root.view.bounds.midY, width: 1, height: 1)
            root.present(share, animated: true)
        }
        #else
        NSWorkspace.shared.activateFileViewerSelecting([url])
        #endif
    }
}

#if os(iOS)
struct ArtView: UIViewRepresentable {
    func makeCoordinator() -> ArtCoordinator { ArtCoordinator() }
    func makeUIView(context: Context) -> WKWebView { ArtWeb.make(coordinator: context.coordinator) }
    func updateUIView(_ view: WKWebView, context: Context) {}
}
#else
struct ArtView: NSViewRepresentable {
    func makeCoordinator() -> ArtCoordinator { ArtCoordinator() }
    func makeNSView(context: Context) -> WKWebView { ArtWeb.make(coordinator: context.coordinator) }
    func updateNSView(_ view: WKWebView, context: Context) {}
}
#endif
