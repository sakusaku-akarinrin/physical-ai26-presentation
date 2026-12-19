import type { CSSProperties, ReactNode } from 'react';

export function Seg<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  style?: CSSProperties;
}) {
  return (
    <div className="seg" style={style}>
      {options.map((o) => (
        <button key={o.value} type="button" className={o.value === value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Range({
  value,
  min,
  max,
  step,
  onChange,
  track,
}: {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  track?: string;
}) {
  return (
    <input
      className="vrange"
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ ['--track' as any]: track }}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

export function VizHead({ title, right }: { title: ReactNode; right?: ReactNode }) {
  return (
    <div className="viz-head">
      <div className="viz-title">{title}</div>
      {right ? <div className="row" style={{ gap: 8 }}>{right}</div> : null}
    </div>
  );
}

export function Swatch({ color, label }: { color: string; label: ReactNode }) {
  return (
    <span className="row" style={{ gap: 5, fontFamily: 'var(--mono)', fontSize: 9.5, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
      <span style={{ width: 7, height: 7, borderRadius: 2, background: color, display: 'inline-block' }} />
      {label}
    </span>
  );
}

export function Stat({ n, l, color }: { n: ReactNode; l: ReactNode; color?: string }) {
  return (
    <div className="kpi">
      <span className="n" style={{ color: color ?? 'var(--ink)' }}>{n}</span>
      <span className="l">{l}</span>
    </div>
  );
}

export function Button({
  children,
  onClick,
  active,
  style,
  title,
}: {
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
  style?: CSSProperties;
  title?: string;
}) {
  return (
    <button type="button" className={`vbtn${active ? ' on' : ''}`} onClick={onClick} style={style} title={title}>
      {children}
    </button>
  );
}

export function Divider({ style }: { style?: CSSProperties }) {
  return <div style={{ height: 1, background: 'var(--line)', width: '100%', ...style }} />;
}
