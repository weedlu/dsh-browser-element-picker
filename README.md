# dsh-browser-element-picker

A DSH Desktop plugin: a crosshair in the built-in Browser toolbar, immediately
right of **Open in system browser**. Pick an element in the page and the plugin
inserts one compact element chip into the composer; the sent message carries the
element's page, CSS selector, attributes, and HTML, so the agent gets the exact
element context while the draft stays a single short chip.

Hover to highlight, click to pick, Esc or a second crosshair click to cancel.
In the composer, click an element chip to select and highlight it — click
selection is exclusive, and clicking the same chip again clears it. Dragging
across the draft selects every chip it covers, and Ctrl+A selects every chip;
clicking blank space or ordinary text clears the selection. Ctrl+C on a
click-selected chip copies the chip (Ctrl+V in the composer pastes it back);
Ctrl+C on a text selection copies the text with each covered chip expanded to
its element's HTML snippet, so pasting anywhere yields the snippet.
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

Requires DSH Desktop 0.2.x; the plugin injects next to the shipped Browser
toolbar's **Open in system browser** action. After installation, refresh the
GUI if the crosshair does not appear immediately.

See [docs/DETAIL.md](docs/DETAIL.md) for inserted fields and limits.
