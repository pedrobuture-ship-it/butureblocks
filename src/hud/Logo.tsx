import { useId } from "react";

/** A coruja da marca. As cores vêm das variáveis `--logo-*` (definidas por modo em xcode.css), então ela acompanha C, Python, Assembly e Circuitos. */
export function Logo({ className, size }: { className?: string; size?: number }) {
  const id = useId();
  return (
    <svg className={className ? `logo-mark ${className}` : "logo-mark"} viewBox="0 0 256 256" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--logo-a, #3b9bff)" }} />
          <stop offset="1" style={{ stopColor: "var(--logo-b, #0a64e0)" }} />
        </linearGradient>
      </defs>
      <rect width="256" height="256" rx="58" fill={`url(#${id})`} />
      <path d="M 46 50 L 98 84 Q 128 74 158 84 L 210 50 Q 218 112 208 152 Q 196 218 128 220 Q 60 218 48 152 Q 38 112 46 50 Z" style={{ fill: "var(--logo-dark, #0b2a63)" }} />
      <path d="M 60 66 L 90 88 L 62 100 Z M 196 66 L 166 88 L 194 100 Z" style={{ fill: "var(--logo-mid, #1c4a9c)" }} />
      <circle cx="92" cy="142" r="44" fill="#ffffff" />
      <circle cx="164" cy="142" r="44" fill="#ffffff" />
      <path d="M 56 112 Q 92 92 122 118 M 200 112 Q 164 92 134 118" fill="none" strokeWidth="7" strokeLinecap="round" style={{ stroke: "var(--logo-brow, #7fb4ff)" }} />
      {[92, 164].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="140" r="30" fill="#ffbe1f" />
          <circle cx={cx} cy="140" r="30" fill="none" stroke="#e08e00" strokeWidth="3" />
          <circle cx={cx} cy="140" r="14.5" style={{ fill: "var(--logo-dark, #0b2a63)" }} />
          <circle cx={cx - 6} cy="133" r="5" fill="#fff" />
        </g>
      ))}
      <path d="M 116 152 Q 128 148 140 152 Q 138 172 128 184 Q 118 172 116 152 Z" fill="#ff9f0a" />
    </svg>
  );
}
