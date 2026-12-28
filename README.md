# dsh-browser-element-picker

A DSH Desktop plugin: a crosshair in the built-in Browser toolbar, immediately
right of **Open in system browser**. Pick an element in the page and the plugin
inserts one compact element chip into the composer; the sent message carries the
element's page, CSS selector, attributes, and HTML, so the agent gets the exact
element context while the draft stays a single short chip.

Hover to highlight, click to pick, Esc or a second crosshair click to cancel.
In the composer the highlight follows the caret and the selection: a caret
beside a chip highlights it, a drag highlights every chip it covers, Ctrl+A
highlights every chip, and clicking blank space or leaving the composer clears
it. Ctrl+C copies the selection in both forms: pasting into a composer restores
the text and the chips where they were, and pasting anywhere else keeps the text
with each chip expanded to its element's HTML snippet.
The toolbar has no public extension slot, so the control is injected next to the
shipped external-open action; it follows every Browser tab.

Install this directory through **Plugins → Add plugin**, or install it with the
`plugin_manager` tool (`install_bundle`, target = this directory).

## Share and install

The package has no dependencies, no build step, and no install scripts.

- **Folder**: zip this directory, have the recipient extract it, then
  **Plugins → Add plugin** and paste the absolute path to the extracted folder.
- **Tarball**: run `npm pack` (or `pnpm pack`) and share the `.tgz`; the
  recipient pastes the absolute path to the `.tgz` (or a URL to it) into
  **Plugins → Add plugin**.
- **npm**: the package is published as
  `dsh-browser-element-picker`; recipients install that name through
  **Plugins → Add plugin**.
- **Git**: push the directory to a repository and have the recipient paste the
  repository URL.

Requires DSH Desktop 0.2.2-rc.5+ (0.2.x), 0.3.0-rc.2+ (0.3.x), or 0.4.0-rc.1+
(0.4.x) (`engines.dsh` is
`>=0.2.2-rc.5 <0.3.0-0 || >=0.3.0-rc.2 <0.4.0-0 || ^0.4.0-rc.1`). The plugin
injects next to the shipped Browser toolbar's **Open in system browser** action.
After installation, refresh the GUI if the crosshair does not appear immediately.

See [docs/DETAIL.md](docs/DETAIL.md) for inserted fields and limits.
