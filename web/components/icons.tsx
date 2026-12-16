export function NoticeMark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M7.5 12.5l3 3 6-6.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckMark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="draw" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" pathLength={1} />
      <path
        className="draw check"
        d="M8 12.4l2.7 2.7L16.2 9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
      />
    </svg>
  );
}

export function AlertMark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path className="draw" d="M12 3.8L21 20H3L12 3.8z" stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" pathLength={1} />
      <path d="M12 9.5v5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="1" fill="currentColor" />
    </svg>
  );
}

export function BlockMark() {
  return (
    <svg className="mark" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="draw" cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.75" pathLength={1} />
      <path d="M6.2 6.2l11.6 11.6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}
