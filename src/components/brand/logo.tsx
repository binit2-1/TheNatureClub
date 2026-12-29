import { cn } from "@/lib/utils"

// The club's emblem as line art: a serrated leaf inside a double ring, traced from the original
// PNG (public/icon.png). public/logo.svg is the same drawing as a standalone file.
// It takes the text colour; thicken the lines at small sizes with a `stroke-*` class.
// `draw` traces the lines in once (rings first, then the leaf); pathLength=1 makes that size-independent.
export function LogoMark({ className, draw }: { className?: string; draw?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("text-leaf", draw && "draw-in", className)}
    >
      <circle cx="50" cy="50" r="47.4" pathLength={1} />
      <circle cx="50" cy="50" r="40.6" pathLength={1} />
      {/* leaf outline, from the stem up the left edge to the tip and back */}
      <path
        pathLength={1}
        d="M32.3 70.7 L30 64.5 L29.1 56.4 L30.9 57.4 L30.8 50.5 L32.4 51.3 L33.4 44.6 L35.1 45.6 L37.4 39.1 L39.2 40.5 L42.6 34.9 L44.1 36.4 L47.2 31.8 L48.7 33.4 L53.2 29.3 L53.4 31.3 L58.3 28 L58.8 29.8 L63.8 26.6 L64.1 28.2 L70.7 25.5 L69.1 32.4 L70.9 32.2 L68.8 38.2 L70.7 37.8 L68.1 43.4 L70 43.3 L67.3 48.2 L68.8 49.5 L65 53.6 L66.7 54.7 L62 58.8 L63.3 60.3 L57.6 63.4 L58.2 65.3 L52.3 67.3 L53 68.9 L46 69.9 L47.2 71.8 L35.5 72 Z"
      />
      {/* midrib + stem */}
      <path pathLength={1} d="M27.6 76 L38 64.2 L44.3 56.8 L52 48 L58.3 41.2 L63.5 34.4" />
      {/* veins */}
      <path
        pathLength={1}
        d="M37.3 65 L36.6 54.3 M37.6 64.8 L47.8 63.8 M43.4 57.4 L42.9 44.5 M43.8 57.2 L57 55.9 M51.5 48.4 L50.7 38 M51.8 48.2 L62 47.3 M57.5 42 L62.7 41.5"
      />
    </svg>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-serif font-black leading-[1.15] *:block", className)}>
      <span>The</span> <span>Nature</span> <span>Club.</span>
    </span>
  )
}
