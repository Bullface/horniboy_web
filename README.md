# Horniboy — Browser add-on

Free Chromium Manifest V3 extension, based on the compact interface of the first Horniboy commit (4fdad48b39a2e7f1dec71baf877fa436ed9091c9). Cyberpunk-Slav dark interface with neon folk-pattern accents, history and group ribbons. No remote rendering, account or paid API.

## Install (Chrome / Edge desktop)
1. Download the Chrome add-on ZIP from [GitHub Releases](https://github.com/Bullface/horniboy_web/releases) (choose the `horniboy-chrome-v*.zip` asset, not the source code ZIP).
2. Extract it to a permanent folder. The extracted folder must contain `manifest.json` directly.
3. Open chrome://extensions or edge://extensions, enable Developer mode, choose Load unpacked, and select that folder. For a local developer build, use this branch, run `npm ci` and `npm run build` with Node 20+, and load `dist/`. Do not use the Cloudflare build.
4. Pin the Horniboy extension and click its toolbar icon. Enter a product and Search.

The control window opens on the selected monitor; real shop windows tile beneath it. Use site checkboxes, previous/next batches and the Columns selector. Real shop pages retain their usual cookies, navigation and stock information. This is **not** an iframe or a single embedded browser tab. Native window placement is subject to OS/browser minimum window sizes and window manager behavior; on a small screen, fewer shops fit. The extension reuses its own tabs and removes only managed tabs when changing batches or closing; unrelated tabs are left alone. The status "Page loaded" means the browser load completed, not that a product is available or the page returned HTTP 200.

## Dynamic websites
Sites -> one line per name and HTTPS search URL template, separated by a pipe. Use the literal placeholder {search_keyword}. The five original providers are preconfigured. OBI uses the canonical trailing-slash search path; BAUHAUS uses its current /suche/produkte?text= search path. Original store filters are configurable rather than tied to a possibly stale store ID. Up to 64 providers. Six V2 groups and historical presets are restored; extra presets start disabled and their live URLs are not verified. Manage groups supports adding, renaming, deleting and assigning sites. No active groups means all enabled sites, as in V2. Popup windows remove the normal tab strip and toolbar, but Chrome/OS security chrome may remain. Requested tile spacing is zero; OS window borders and minimum sizes can still affect placement. No host permissions, no content injection or header modifications. Storage is local; the extension uses storage.session to track its own windows and system.display to calculate available monitor geometry.

## Tests
npm run check runs shared validation, layout, native window lifecycle tests with a mocked Chrome API and builds dist. The separate Chromium workflow runs a real unpacked extension with two controlled fixture stores, creates two native windows, and checks cleanup. This does not verify every operating system's visual placement or live shop stock. Use the built-in Debug dialog for technical event export. Check the actual CI runs before installing.

## Deployment
A regular hosted website cannot control arbitrary native browser windows without an installed add-on. This branch is the installed version; the separate cloudflare-worker branch is the no-install website. No production branch has to be replaced.
