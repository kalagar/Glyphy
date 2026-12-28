<img src="docs/images/logo.png" alt="Glyphy chameleon logo" width="120">

# Glyphy

[![CI](https://github.com/kalagar/Glyphy/actions/workflows/ci.yml/badge.svg)](https://github.com/kalagar/Glyphy/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/kalagar/Glyphy)](https://github.com/kalagar/Glyphy/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Website](https://kalagar.github.io/Glyphy/)** · **[Download](https://github.com/kalagar/Glyphy/releases/latest)** · **[Changelog](CHANGELOG.md)**

A browser extension (Manifest V3) for Chrome, Edge, Firefox, and Safari that lets you apply any installed system font to specific websites — configured per-domain. Visit a site, pick a font, and it sticks.

## Features

- **Per-domain font overrides** — LinkedIn, GitHub, and ChatGPT can each use a different font
- **System fonts only** — the dropdown reflects fonts actually installed on your machine
- **Live updates** — font changes apply instantly without a page reload
- **Enable / disable toggle** — pause the override without losing your font choice
- **Reset** — clear a site's setting entirely with one click
- **www-prefix fallback** — a rule saved for `google.com` also applies on `www.google.com` and vice versa
- **Icon font protection** — glyph/icon fonts (Material Icons, Font Awesome, etc.) are excluded from the override so icons keep rendering correctly
- **Options page** — manage all configured sites in one place; includes quick-access rows for popular sites (Google, YouTube, Gmail, LinkedIn, ChatGPT, X, and more) plus a form to add any custom domain
- **Export / import settings** — back up all your per-domain font rules as a JSON file or restore them on another machine
- **Per-site RTL toggle** — enable RTL text support (`unicode-bidi: plaintext; text-align: start`) per site from the Options page or directly from the popup; covers Arabic, Persian, Hebrew, Urdu, and other RTL scripts with regional subtag support (e.g. `ar-SA`, `fa-IR`); on YouTube and YouTube Studio it is on by default once the site is configured, detecting direction per text (RTL comments and titles align right; Studio's "Read more" moves to the left as «بیشتر بخوانید»)

## Screenshots

Wikipedia before and after applying American Typewriter:

| Original | With Glyphy |
| --- | --- |
| ![Wikipedia article in its default font](docs/images/before.png) | ![The same article in American Typewriter](docs/images/after.png) |

**Popup**: set the font for the current site.

<img src="docs/images/popup.png" alt="Glyphy popup with a font saved for en.wikipedia.org" width="280">

**Options page**: manage every site in one place.

<img src="docs/images/options.png" alt="Glyphy options page listing popular sites and their fonts" width="720">

<sub>Wikipedia content is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).</sub>

## Installation

Glyphy is not published to any extension store yet, so you load it manually. Download and unzip the
[latest release](https://github.com/kalagar/Glyphy/releases/latest), or clone this repository. The compiled
scripts are committed, so no build step is needed.

### Google Chrome

1. Download or clone Glyphy as described above.
2. Open `chrome://extensions` in Chrome.
3. Toggle **Developer mode** on (top-right corner).
4. Click **Load unpacked** and select the Glyphy folder.
5. The chameleon icon appears in the toolbar — pin it for quick access.

### Microsoft Edge

Edge is Chromium-based and runs the extension natively — no code changes needed. Load it as an unpacked extension:

1. Download or clone Glyphy as described above.
2. Open `edge://extensions` in Edge.
3. Toggle **Developer mode** on (bottom-left corner).
4. Click **Load unpacked** and select the Glyphy folder.
5. The chameleon icon appears in the toolbar — pin it for quick access.

> **Note:** Edge supports `chrome.fontSettings.getFontList()`, so the system-font dropdown works exactly as in Chrome.

### Firefox

Load as a temporary add-on (no signing required for local testing):

1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on…** and select `manifest.json` from the Glyphy folder.

Firefox removes temporary add-ons when it restarts.

> **Note on fonts:** Firefox does not implement the `fontSettings` API, so the font dropdown uses a curated built-in list. A free-text field appears below the dropdown so you can type any font name not shown in the list.

### Safari

Safari cannot load unpacked extensions directly. You must convert the project to an Xcode app first:

1. Install Xcode from the Mac App Store (requires macOS).
2. Run Apple's converter from the project root:
   ```
   xcrun safari-web-extension-converter /path/to/Glyphy
   ```
   This generates an Xcode project (`Glyphy (macOS)/Glyphy.xcodeproj`).
3. Open the generated project in Xcode and build it (**Product → Build**).
4. Run the containing app once so Safari registers the extension.
5. In Safari, go to **Settings → Extensions** and enable **Glyphy**.
6. For local testing with an unsigned build, first enable **Develop → Allow Unsigned Extensions** in Safari (the Develop menu must be enabled via **Settings → Advanced → Show features for web developers**).

> **Note on fonts:** Safari does not implement the `fontSettings` API, so the font dropdown uses the same curated built-in list as Firefox. The free-text field lets you type any font name not shown in the list.

> **Distribution:** Safari extensions must ship as part of a native macOS/iOS app via the Mac App Store, which requires an Apple Developer Program membership.

## Usage

### Popup

1. Navigate to any website.
2. Click the **Glyphy** toolbar icon.
3. Select a font from the dropdown (your installed system fonts).
4. Click **Save** — the page updates live and the choice is remembered for this domain.
5. Use the **Enabled** checkbox to toggle the override on/off.
6. Use the **RTL text support** checkbox to enable right-to-left rendering for the current site.
7. Click **Reset** to clear the site's setting entirely.

### Keyboard shortcut

Press **Alt+Shift+G** to open the popup without clicking the toolbar icon.

To customize the shortcut:
- **Chrome:** `chrome://extensions/shortcuts`
- **Edge:** `edge://extensions/shortcuts`
- **Firefox:** `about:addons` → gear icon → **Manage Extension Shortcuts**

### Options page

Click **Manage all sites** in the popup, or go to your browser's extensions page → Glyphy → **Extension options** (`chrome://extensions` in Chrome, `edge://extensions` in Edge).

- **Popular sites** section — pre-listed rows for common sites; pick a font and toggle RTL support per site.
- **Custom sites** section — shows any domains you've configured that aren't in the popular list.
- **Add custom site** form — enter a domain (or full URL) and a font to add a new override.

## How it works

| File | Role |
| --- | --- |
| `manifest.json` | Extension manifest (MV3), declares permissions and entry points |
| `src/content.js` | Runs at `document_start` on every page; reads the site's saved settings and injects the font and RTL styles; re-renders when settings change |
| `src/popup.js` / `popup.html` | Toolbar popup; saves `{ font, enabled, rtl }` for the current hostname |
| `src/options.js` / `options.html` | Management page; popular-site rows, custom domains, and JSON export/import |
| `src/lib/css.js` | Builds the injected CSS: the font override, icon-font exclusions, and RTL rules (dedicated ones for YouTube/Studio and ChatGPT, generic `lang`/`dir` matching elsewhere) |
| `src/lib/fonts.js` | Lists system fonts via `chrome.fontSettings.getFontList()`, or a curated list where the API is unavailable (Firefox, Safari) |
| `src/lib/storage.js` | `chrome.storage.local` helpers, including the `www.` fallback |
| `src/lib/config.js` | Shared constants, including the sites where RTL is on by default |
| `content.js`, `popup.js`, `options.js` | Compiled bundles; generated by `npm run build`, do not edit by hand |
| `options.css` / `popup.css` | Styles for the respective pages |
| `docs/` | Project website (GitHub Pages) and screenshots; not part of the extension |

The `!important` rule is required to override site-specific font declarations. If a site's icons break after enabling a font, extend the `ICON_EXCLUSIONS` selector constant in `src/lib/css.js` and run `npm run build`.

## Permissions

| Permission | Why |
| --- | --- |
| `storage` | Persist per-domain font settings |
| `fontSettings` | Enumerate fonts installed on the system |
| `activeTab` | Read the current tab's hostname in the popup |
| `<all_urls>` (host) | Inject the content script on every page |

## Contributing

1. Fork the repo and create a branch named by **type** (this drives the version bump).
2. Load the extension from your fork as described in [Installation](#installation).
3. Edit the files in `src/`, run `npm ci` once and then `npm run build`, and test across a few sites.
   Commit the rebuilt bundles along with your source changes.
4. Open a pull request with a **conventional-commit title matching the branch type**
   (e.g. `feat: …`). The PR title becomes the squash commit and
   [Release Please](https://github.com/googleapis/release-please) bumps the version
   automatically on merge to `master`.

### Versioning automation

Branch type and PR title together decide the semver bump. A PR Title Guard check
enforces that they match:

| Branch prefix                     | PR title        | Version bump |
| --------------------------------- | --------------- | ------------ |
| `feature/`, `feat/`               | `feat: …`       | MINOR        |
| `fix/`, `bug/`, `bugfix/`         | `fix: …`        | PATCH        |
| `hotfix/`                         | `fix: …`        | PATCH        |
| `breaking/`                       | `feat!: …`      | MAJOR        |
| `refactor/`, `perf/`              | matching type   | PATCH        |
| `chore/`, `docs/`, `ci/`, `test/` | matching type   | no release   |

Release Please updates `manifest.json`, `CHANGELOG.md`, the git tag, and the built
`.zip` artifact — no manual version edits needed.

## Build

The `scripts/build.sh` script packages the extension into installable artifacts for Chrome/Edge and Firefox.

### Prerequisites

- Node.js and `npm ci` (for esbuild)
- `zip` (pre-installed on macOS and most Linux distributions)
- `python3` (used to read the version from `manifest.json`)

### Running the build

```bash
# Compile JS sources only (esbuild)
npm run build

# Package extension artifacts (requires compiled sources)
npm run package
# or
./scripts/build.sh
```

The script creates `~/Downloads/glyphy/` if it does not exist and writes:

| File | Target |
| --- | --- |
| `glyphy-<version>-chrome.zip` | Chrome / Edge |
| `glyphy-<version>-firefox.xpi` | Firefox |

### Installing the built artifacts

**Chrome / Edge:**
1. Unzip `glyphy-<version>-chrome.zip` to a folder.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the unzipped folder.

**Firefox:** the `.xpi` is unsigned, and regular Firefox only installs signed add-ons permanently.
Load it as a temporary add-on (see [Firefox](#firefox)), or use Firefox Developer Edition or ESR with
`xpinstall.signatures.required` set to `false` in `about:config`, then:

1. Open `about:addons` in Firefox.
2. Click the gear icon → **Install Add-on From File…**
3. Select `glyphy-<version>-firefox.xpi`.

## License

[MIT](LICENSE)
