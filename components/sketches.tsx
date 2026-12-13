export function PlaneMark({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 56 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3 16.5 53 3 37 44 22 27 13 36 15 23 3 16.5Z"
        fill="currentColor"
        opacity=".14"
      />
      <path
        d="M3 16.5Q26 10 53 3L37 44 22 27Q33 17 53 3L15 23 3 16.5ZM15 23 13 36 22 27"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Flight() {
  return (
    <div className="little-flight" aria-hidden="true">
      <svg viewBox="0 0 238 108" fill="none">
        <path
          d="M3 88C50 112 130 91 125 61C121 37 88 46 95 64C106 92 166 68 201 31"
          stroke="currentColor"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeDasharray="5 7"
        />
      </svg>
      <PlaneMark />
    </div>
  );
}

export function BrushStroke() {
  return (
    <svg
      aria-hidden="true"
      className="brush"
      viewBox="0 0 200 19"
      preserveAspectRatio="none"
    >
      <path
        d="M3 14Q78 -5 194 6Q202 8 195 11C121 6 78 9 6 18Q-2 18 3 14Z"
        fill="currentColor"
      />
      <path
        d="M43 15Q100 6 177 13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
        fill="none"
      />
    </svg>
  );
}

export function GitHubIcon({ size = 25 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M12 .7A11.55 11.55 0 0 0 8.35 23.2c.58.1.79-.25.79-.56l-.02-2.15c-3.21.7-3.89-1.37-3.89-1.37-.53-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.78 1.19 1.78 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.57-.29-5.27-1.28-5.27-5.71 0-1.26.45-2.3 1.19-3.1-.12-.3-.51-1.48.11-3.07 0 0 .97-.31 3.18 1.18a11.12 11.12 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.77.12 3.07.74.8 1.18 1.84 1.18 3.1 0 4.44-2.71 5.41-5.29 5.7.42.36.79 1.06.79 2.15l-.02 3.18c0 .31.21.67.8.56A11.55 11.55 0 0 0 12 .7Z" />
    </svg>
  );
}
