export function EmptyProof({ label }: { label: string }) {
  return (
    <div className="empty">
      <svg className="empty-art" viewBox="0 0 240 130" fill="none" aria-hidden="true">
        <defs>
          <pattern id="dots" width="10" height="10" patternUnits="userSpaceOnUse">
            <circle cx="1.5" cy="1.5" r="1.2" className="dots" />
          </pattern>
        </defs>
        <rect x="0" y="0" width="240" height="130" fill="url(#dots)" />
        <g transform="rotate(-4 80 67)">
          <rect x="28" y="34" width="104" height="66" rx="8" className="surface" />
        </g>
        <rect x="40" y="26" width="104" height="70" rx="8" className="surface" />
        <rect x="52" y="40" width="54" height="6" rx="3" className="ink" />
        <rect x="52" y="52" width="76" height="4" rx="2" className="ink soft" />
        <rect x="52" y="61" width="66" height="4" rx="2" className="ink soft" />
        <rect x="52" y="74" width="34" height="10" rx="5" className="accent-fill" />
        <path d="M144 61h30" className="accent-stroke" strokeWidth="1.5" strokeDasharray="3 4" />
        <circle cx="186" cy="61" r="14" className="accent-fill" />
        <circle cx="186" cy="61" r="14" className="accent-stroke" strokeWidth="1.5" fill="none" />
        <path d="M180 61l4 4 7-8" className="accent-stroke" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="144" cy="34" r="3" className="accent-fill" />
        <circle cx="212" cy="88" r="2.5" className="accent-fill" />
      </svg>
      <p>{label}</p>
    </div>
  );
}
