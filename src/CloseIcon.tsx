// The X in Modal's and Alert's close buttons. Drawn, not typed as "×": that character sits
// about 2px below the center of the text beside it. Decorative: the button carries the name.

export function CloseIcon() {
  return (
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
  );
}
