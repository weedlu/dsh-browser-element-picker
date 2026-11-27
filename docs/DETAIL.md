# Browser element picker

Adds a crosshair control to the built-in Browser toolbar, immediately to the
right of the **Open in system browser** action. Click it, move the pointer over
the page, and click the element you want changed. The plugin inserts a
structured descriptor into the composer draft; add your instruction and send it
as one message.

The toolbar has no public extension slot, so the control is injected into the
shipped Browser toolbar next to that action. It follows each Browser tab; if a
future DSH release changes the toolbar, the plugin stops injecting the control
instead of misplacing it.

## What gets captured

- Page title and URL
- Tag, id, classes, and selected attributes (`role`, `aria-label`,
  `data-testid`, `href`, `src`, and similar)
- Visible text and the element's `outerHTML`
- A best-effort CSS selector for the element
- Its viewport rectangle
- A React source location (`file:line` and component name) when the page is
  running a development build that exposes `_debugSource`

## Workflow

1. Open a page in the right-sidebar **Browser** tab.
2. Click the crosshair in the Browser toolbar (right of **Open in system browser**).
3. Hover to highlight, click to select, or press **Esc** to cancel. Clicking the
   crosshair again also cancels.
4. The element block is inserted into the composer. Add what should change, then
   send.

## Limits

- Desktop only: the shipped Web-profile browser uses an iframe carrier that
  does not expose the page DOM.
- The picker runs in the top frame. Elements inside cross-origin or same-origin
  iframes, and closed shadow roots, are not selectable.
- React source locations depend on the page's build. Production builds usually
  omit them, and minified component names are not useful.
- The plugin writes a draft; it does not send the message automatically.
