// A message about what just happened. An error is announced at once (role="alert"); the other
// tones wait for a pause (role="status"). Neither moves focus. Each tone is its color as text on
// a /15 fill of itself, the pairs theme.test.ts checks for contrast (Tag's tones). There is no
// info token, so `info` uses primary.

import type { ReactNode } from "react";
import { Button } from "./Button.js";

const TONES = {
  success: "border-success/40 bg-success/15 text-success",
  error: "border-destructive/40 bg-destructive/15 text-destructive",
  warning: "border-warning/40 bg-warning/15 text-warning",
  info: "border-primary/40 bg-primary/15 text-primary",
};

export function Alert({
  tone = "info",
  onDismiss,
  dismissLabel = "Dismiss",
  children,
}: {
  tone?: keyof typeof TONES;
  /** Shows a dismiss button. The caller stops rendering the Alert. */
  onDismiss?: () => void;
  /** The dismiss button's accessible name. */
  dismissLabel?: string;
  children: ReactNode;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${TONES[tone]}`}
    >
      <div>{children}</div>
      {onDismiss && (
        <Button variant="ghost" size="icon" aria-label={dismissLabel} onClick={onDismiss}>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            className="size-3"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <path d="M2 2l8 8M10 2l-8 8" />
          </svg>
        </Button>
      )}
    </div>
  );
}
