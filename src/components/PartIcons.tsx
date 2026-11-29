import type { CategoryKey } from '@/types';

interface IconProps {
  className?: string;
}

export function BearingIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="48" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="60" cy="60" r="28" fill="#fff" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="60" cy="60" r="10" fill="#1e3a5f" />
      {[0, 60, 120, 180, 240, 300].map((deg) => {
        const r = (deg * Math.PI) / 180;
        const x = 60 + 38 * Math.cos(r);
        const y = 60 + 38 * Math.sin(r);
        return <circle key={deg} cx={x} cy={y} r="6" fill="#4a7ab8" />;
      })}
    </svg>
  );
}

export function GearIcon({ className }: IconProps) {
  const teeth = 12;
  const outer = 54;
  const root = 44;
  const path: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = ((i * 360) / teeth - 6) * (Math.PI / 180);
    const a1 = ((i * 360) / teeth - 2) * (Math.PI / 180);
    const a2 = ((i * 360) / teeth + 2) * (Math.PI / 180);
    const a3 = ((i * 360) / teeth + 6) * (Math.PI / 180);
    const p0 = `${60 + outer * Math.cos(a0)},${60 + outer * Math.sin(a0)}`;
    const p1 = `${60 + outer * Math.cos(a1)},${60 + outer * Math.sin(a1)}`;
    const p2 = `${60 + root * Math.cos(a2)},${60 + root * Math.sin(a2)}`;
    const p3 = `${60 + root * Math.cos(a3)},${60 + root * Math.sin(a3)}`;
    if (i === 0) path.push(`M${p0}`);
    path.push(`L${p1}`, `L${p2}`, `L${p3}`);
  }
  path.push('Z');
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d={path.join(' ')} fill="#e8eef6" stroke="#1e3a5f" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="60" cy="60" r="18" fill="#fff" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="60" cy="60" r="6" fill="#1e3a5f" />
    </svg>
  );
}

export function PumpIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="48" cy="60" r="34" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <path d="M82 46h22a4 4 0 014 4v20a4 4 0 01-4 4H82z" fill="#4a7ab8" stroke="#1e3a5f" strokeWidth="3" />
      <path d="M30 54h18v12H30z" fill="#4a7ab8" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="48" cy="60" r="14" fill="#fff" stroke="#1e3a5f" strokeWidth="2.5" />
      <path d="M48 50l8 10-8 10-8-10z" fill="#1e3a5f" />
    </svg>
  );
}

export function ValveIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 52h40v16H14z" fill="#4a7ab8" stroke="#1e3a5f" strokeWidth="3" />
      <path d="M66 52h40v16H66z" fill="#4a7ab8" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="60" cy="60" r="18" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <path d="M60 42V20M44 20h32" stroke="#1e3a5f" strokeWidth="3" strokeLinecap="round" />
      <circle cx="60" cy="60" r="6" fill="#1e3a5f" />
    </svg>
  );
}

export function MotorIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="22" y="42" width="64" height="36" rx="8" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <rect x="86" y="50" width="20" height="20" rx="3" fill="#4a7ab8" stroke="#1e3a5f" strokeWidth="3" />
      {[30, 42, 54, 66, 78].map((x) => (
        <line key={x} x1={x} y1="42" x2={x} y2="78" stroke="#1e3a5f" strokeWidth="2" opacity="0.5" />
      ))}
      <circle cx="60" cy="60" r="9" fill="#1e3a5f" />
    </svg>
  );
}

export function FilterIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 30h76l-30 34v28H52V64z" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" strokeLinejoin="round" />
      <path d="M40 42h40M46 52h28" stroke="#4a7ab8" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function SealIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="60" cy="60" r="42" fill="none" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="60" cy="60" r="30" fill="none" stroke="#4a7ab8" strokeWidth="6" />
      <circle cx="60" cy="60" r="20" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
    </svg>
  );
}

export function BeltIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="34" cy="60" r="22" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <circle cx="86" cy="60" r="16" fill="#e8eef6" stroke="#1e3a5f" strokeWidth="3" />
      <path d="M34 38h52M34 82h52" stroke="#4a7ab8" strokeWidth="4" strokeLinecap="round" />
      <circle cx="34" cy="60" r="6" fill="#1e3a5f" />
      <circle cx="86" cy="60" r="5" fill="#1e3a5f" />
    </svg>
  );
}

const iconMap: Record<CategoryKey, (props: IconProps) => React.JSX.Element> = {
  bearing: BearingIcon,
  gear: GearIcon,
  pump: PumpIcon,
  valve: ValveIcon,
  motor: MotorIcon,
  filter: FilterIcon,
  seal: SealIcon,
  belt: BeltIcon,
};

export function PartIcon({ category, className }: { category: CategoryKey; className?: string }) {
  const Cmp = iconMap[category];
  return <Cmp className={className} />;
}
