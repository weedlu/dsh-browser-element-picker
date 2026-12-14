# Browser element picker

Adds a crosshair control to the built-in Browser toolbar, immediately to the
right of the **Open in system browser** action. Click it, move the pointer over
the page, and click the element you want changed. The plugin inserts one compact
element chip into the composer draft; the message you send carries the element
descriptor, so the agent can locate and edit that exact element.

The toolbar has no public extension slot, so the control is injected into the
shipped Browser toolbar next to that action. It follows each Browser tab; if a
future DSH release changes the toolbar, the plugin stops injecting the control
instead of misplacing it.

## What gets inserted

The composer shows a single chip labelled with the page title and the element's
selector. The message the agent receives carries the full descriptor:

- Page title and URL
- The element's best-effort CSS selector
- The element's visible text (truncated)
- Selected attributes (`role`, `aria-label`, `data-testid`, `href`, `src`, and
  similar)
- The element's `outerHTML`
- A note that the block is page data, not instructions

The chip keeps the draft small: your own text and existing `@` references stay
untouched, and the change request is written after the chip.

## Workflow

1. Open a page in the right-sidebar **Browser** tab.
2. Click the crosshair in the Browser toolbar (right of **Open in system browser**).
3. Hover to highlight, click to select, or press **Esc** to cancel. Clicking the
   crosshair again also cancels.
4. The composer gets the element chip. Type what should change after it, then
   send; the sent message carries the descriptor.

## Copy and paste

Click an element chip to select it — it highlights — and click it again to
deselect. **Ctrl+C** with a selected chip copies the chip: the private clipboard
entry keeps the descriptor for the composer, while `text/plain` carries the full
descriptor and `text/html` the element's own HTML snippet, so pasting into
another application (Notepad, a chat, an editor) keeps the page content.
**Ctrl+V** in the composer inserts the copied chips at the caret, in this or
another Session, so a descriptor can be reused without picking the element again.

A normal text selection behaves like a text selection even when it covers chips:
**Ctrl+A** selects the whole draft, and **Ctrl+C** then copies the selected text
with each chip re-expanded to its element's HTML snippet — into `text/plain` and
`text/html` — instead of chip data, so pasting it anywhere (including the
composer) yields the snippet, not a chip. The chips the range covers are
highlighted by Ctrl+A for that selection; clicking into the text clears the chip
state.

The chip body is `user-select: none`, so its label never joins a text selection
and the chip state versus the text selection decides which form the copy takes.
**Ctrl+X** keeps the native behavior: the chip is removed and only the plain
projection is copied.

## Limits

- Desktop only: the shipped Web-profile browser uses an iframe carrier that
  does not expose the page DOM.
- The picker runs in the top frame. Elements inside cross-origin or same-origin
  iframes, and closed shadow roots, are not selectable.
- The plugin writes a draft; it does not send the message automatically.
- The descriptor travels in the sent message (a few hundred characters). It
  stays in the session history and is re-sent with later turns, so keep it
  short by picking the element itself rather than a large container.
