# Nightstand Clock

A tiny, offline-capable, dark PWA clock for iPhone. No framework, backend, account, analytics, or external runtime dependencies.

## Files

- `index.html` — app shell
- `styles.css` — full-screen OLED-black design
- `app.js` — local time/date and Screen Wake Lock
- `manifest.webmanifest` — Home Screen app metadata
- `service-worker.js` — caches the app shell for offline use
- `icons/` — app icons

## Run locally on your Mac

A PWA needs to be served over HTTPS (or localhost), not opened as a `file://` page.

1. Unzip the project.
2. Open Terminal and `cd` into the `nightstand-clock` folder.
3. Run:

   ```bash
   python3 -m http.server 8080
   ```

4. On your Mac, visit `http://localhost:8080`.

This is for local preview. To install on your iPhone, publish the folder to an HTTPS host.

## Publish free with GitHub Pages

1. Create a GitHub repository, for example `nightstand-clock`.
2. Upload the contents of this folder to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then Save.
6. Wait for the Pages URL, typically `https://YOUR-USERNAME.github.io/nightstand-clock/`.

You can also deploy the folder using Cloudflare Pages. Use the direct-upload option and upload the project folder.

## Install on iPhone 15

1. Open the HTTPS site in **Safari** on the iPhone.
2. Tap **Share**.
3. Choose **Add to Home Screen**.
4. Keep **Open as Web App** enabled, then tap **Add**.
5. Launch **Nightstand** from the Home Screen.
6. Connect the phone to power.

The app requests a Screen Wake Lock while visible. Screen Wake Lock support for installed Home Screen web apps requires a compatible iOS version (iOS 18.4 or later). If unsupported or denied, the app still works as a clock, but iOS may dim/lock the display.

## Recommended iPhone settings

- Update to iOS 18.4 or later.
- Settings → Display & Brightness → Auto-Lock → Never (if available).
- Set brightness low enough for comfortable overnight use.
- Disable automatic brightness only if you prefer to manage it manually.

## Notes and limitations

- The app uses the iPhone's local time and date settings.
- It updates at minute boundaries, rather than running a constant animation loop.
- The black background is OLED-friendly, but the display still consumes power.
- A PWA cannot override manual locking, Low Power Mode/system decisions, thermal protection, or all iOS lifecycle behavior.
- Wake Lock is not a guarantee against every possible system-initiated screen shutdown.
- To update after changing files, deploy the new version. If an old version remains cached, close and reopen the Home Screen app; service-worker updates can take a short time to activate.

## Customize

- Change `hourCycle: "h23"` in `app.js` to `"h12"` for a 12-hour clock.
- Adjust `.time` and `.date` in `styles.css` to change typography and spacing.
- Keep the background black for an OLED-friendly nightstand display.
