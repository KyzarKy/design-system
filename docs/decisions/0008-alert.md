# ADR 0008: Alert

**Status:** accepted, 2026-12-11, when #10 merged and 0.8.0 is published. Ky asked for a component to show messages about the status of actions.

## Decision

**`Alert`** has four tones: `success`, `error`, `warning`, `info` (default). Conflict messages
use `error`. Each is a token's color as text on a /15 fill of itself with a /40 border, the pairs
the theme test already checks for `Tag`. There is no info token, so `info` uses `primary`.

An `error` has `role="alert"`; the other tones have `role="status"`. Screen readers announce both
without moving focus.

`onDismiss` shows a dismiss button, named "Dismiss" unless `dismissLabel` is set. `Alert` holds
no open state: the caller stops rendering it.

**Auto-dismiss.** With `onDismiss`, a `success` or `info` alert calls it after 8 seconds; an
`error` or `warning` alert stays until dismissed. `duration` (milliseconds, 0 for never)
overrides the default per alert. The count stops while the pointer or keyboard focus is on the
alert or the browser tab is hidden, and starts over when they leave or the tab returns, so a message being read isn't pulled away. Without
`onDismiss` nothing can dismiss the alert, so nothing times out.

Why those numbers, from what was found:

- WCAG [2.2.1 Timing Adjustable](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
  sets no number of seconds. It asks that a time limit the content sets can be turned off,
  adjusted, or extended. Whether a notification-only toast falls under it is disputed among
  accessibility practitioners, so a message the user may still need shouldn't be on a timer.
- Material's guidance for a snackbar that needs no action is roughly 4 to 10 seconds (a
  third-party wrapper's reading of it; I couldn't confirm the range on Google's own page).
  Shopify's Polaris asks for at least 10 seconds for accessibility; Dialpad's design system
  requires at least 6; Michigan's defaults to 10; Zuora's is 4.
- Several systems keep errors up: Red Hat warns that a message on a timer is lost when the user
  switches tabs, and Chrome's guidance is to pause dismissal while focus is inside the message.
- 8 seconds is inside the 4 to 10 range, toward the longer end because an `Alert` holds a
  sentence, not a two-word snackbar. No source gave a different time per tone. Which tones stay is a
  judgment from the rest: an error or a warning may be needed again, so it isn't timed.

The dismiss X is a drawn SVG, shared with `Modal`'s close button. The "×" character sat about
2px below the text's center, in `Modal` as well, so `Modal` changes too.

## Not decided here

- **Focus after dismissing.** The caller decides where focus goes.
- **A title line.** Not built.
- **Resuming where the count stopped.** After the pointer leaves, the count starts over
  at the full duration.
