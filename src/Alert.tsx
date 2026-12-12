// A message about what just happened. An error is announced at once (role="alert"); the other
// tones wait for a pause (role="status"). Neither moves focus. Each tone is its color as text on
// a /15 fill of itself, the pairs theme.test.ts checks for contrast (Tag's tones). There is no
// info token, so `info` uses primary.

import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "./Button.js";
import { CloseIcon } from "./CloseIcon.js";

const TONES = {
  success: "border-success/40 bg-success/15 text-success",
  error: "border-destructive/40 bg-destructive/15 text-destructive",
  warning: "border-warning/40 bg-warning/15 text-warning",
  info: "border-primary/40 bg-primary/15 text-primary",
};

// Milliseconds before an Alert dismisses itself; 0 stays until dismissed. A success or info
// message is read once and done. An error or warning may be needed again, so it stays.
const DURATION = { success: 8000, error: 0, warning: 0, info: 8000 };

export function Alert({
  tone = "info",
  duration = DURATION[tone],
  onDismiss,
  dismissLabel = "Dismiss",
  children,
}: {
  tone?: keyof typeof TONES;
  /** Shows a dismiss button, and is called when the button is pressed or `duration` runs out.
   * The caller stops rendering the Alert. */
  onDismiss?: () => void;
  /** Milliseconds until `onDismiss` is called by itself, 0 for never. Defaults by tone. The
   * count stops while the pointer or keyboard focus is on the Alert or the tab is hidden, and
   * starts over after. */
  duration?: number;
  /** The dismiss button's accessible name. */
  dismissLabel?: string;
  children: ReactNode;
}) {
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const timed = Boolean(onDismiss) && duration > 0;
  // A tab in the background, or a minimized window, isn't being read.
  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  useEffect(() => {
    if (!timed || paused || hidden) return;
    const timer = setTimeout(() => dismiss.current?.(), duration);
    return () => clearTimeout(timer);
  }, [timed, paused, hidden, duration]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: the handlers only pause the timer.
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${TONES[tone]}`}
    >
      <div>{children}</div>
      {onDismiss && (
        <Button variant="ghost" size="icon" aria-label={dismissLabel} onClick={onDismiss}>
          <CloseIcon />
        </Button>
      )}
    </div>
  );
}
