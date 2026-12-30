/* Ad Orientem · Capacitor native shell bridge.
   No-op on web / GitHub Pages. Activates only inside a native Capacitor WebView. */
(function initAoNativeBridge() {
  if (typeof window === "undefined" || !window.Capacitor?.isNativePlatform?.()) return;

  document.documentElement.classList.add("ao-native");

  const plugins = window.Capacitor.Plugins || {};

  if (plugins.StatusBar) {
    try { plugins.StatusBar.setStyle?.({ style: "DARK" }); } catch {}
    try { plugins.StatusBar.setBackgroundColor?.({ color: "#080c12" }); } catch {}
  }

  if (plugins.App?.addListener) {
    try {
      plugins.App.addListener("backButton", () => {
        if (typeof window.__aoShellBack === "function") {
          const handled = window.__aoShellBack();
          if (handled) return;
        }
        if (window.history.length > 1) {
          window.history.back();
          return;
        }
        try { plugins.App.exitApp?.(); } catch {}
      });
    } catch {}
  }
})();
