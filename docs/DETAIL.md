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

## Selecting and copying chips

- **Click** an element chip to select and highlight it. Click selection is
  exclusive: clicking another chip moves the selection to that chip, and
  clicking the same chip again clears it.
- **Drag** across the draft: every element chip the selection range covers is
  selected and highlighted.
- **Ctrl+A** selects the whole draft and highlights every element chip.
- Clicking blank space or ordinary text clears the whole selection.
- After a drag or Ctrl+A, clicking a chip selects only that chip.

**Ctrl+C** copies the selected chips. In the composer, **Ctrl+V** inserts them
as chips again, in this or another Session. Everywhere else — Notepad, a chat,
an editor — the same copy reads as the picked elements' HTML snippets: `text/html`
holds the markup and `text/plain` the snippet text. A text selection that covers
chips also expands those chips to their HTML snippet in the copied text, so the
page content survives outside the composer. **Ctrl+X** keeps the native behavior:
the chip is removed and only the plain projection is copied.

The chip body is `user-select: none`, so its label never joins a text selection;
the highlighted chip state carries the selection instead.

## Limits

- Desktop only: the shipped Web-profile browser uses an iframe carrier that
  does not expose the page DOM.
- The picker runs in the top frame. Elements inside cross-origin or same-origin
  iframes, and closed shadow roots, are not selectable.
- The plugin writes a draft; it does not send the message automatically.
- The descriptor travels in the sent message (a few hundred characters). It
  stays in the session history and is re-sent with later turns, so keep it
  short by picking the element itself rather than a large container.
