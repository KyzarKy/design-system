# ADR 0008: Alert

**Status:** proposed. Ky asked for a component to show success and conflict messages.

## Decision

**`Alert`** has four tones: `success`, `error`, `warning`, `info` (default). Conflict messages
use `error`. Each is a token's color as text on a /15 fill of itself with a /40 border, the pairs
the theme test already checks for `Tag`. There is no info token, so `info` uses `primary`.

An `error` has `role="alert"`; the other tones have `role="status"`. Screen readers announce both
without moving focus.

`onDismiss` shows a dismiss button, named "Dismiss" unless `dismissLabel` is set. `Alert` holds
no open state: the caller stops rendering it.

## Not decided here

- **Focus after dismissing.** The caller decides where focus goes.
- **Auto-dismiss and a title line.** Not built.
