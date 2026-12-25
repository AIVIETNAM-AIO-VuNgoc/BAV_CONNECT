'use client';
import type { ReactNode } from 'react';
import type { Product } from '@/types/demo';
import { Package } from 'lucide-react';
export function Avatar({ initials, large = false }: { initials: string; large?: boolean }) {
  return (
    <span
      className={'avatar ' + (large ? 'large' : '')}
      style={{
        background: 'hsl(' + (((initials.charCodeAt(0) || 66) * 13) % 360) + ' 65% 91%)',
        color: 'hsl(' + (((initials.charCodeAt(0) || 66) * 13) % 360) + ' 53% 35%)',
      }}
    >
      {initials}
    </span>
  );
}
export function ProductPhoto({ p, large = false }: { p: Product; large?: boolean }) {
  return (
    <div
      role="img"
      aria-label={p.title}
      className={'product-photo photo-' + p.photo + (large ? ' big-photo' : '')}
    >
      <div className="photo-fallback">{['📚', '🧮', '🎧', '🎒', '💻', '🏸'][p.photo % 6]}</div>
      <div className="photo-asset" />
    </div>
  );
}
export function PageHeading({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children?: ReactNode;
}) {
  return (
    <div className="pageheading">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {children}
    </div>
  );
}
export function Empty({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="empty">
      <Package size={40} />
      <h3>{title}</h3>
      <p>{sub}</p>
    </div>
  );
}
export function Tilt({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={'tilt ' + className}
      onMouseMove={(e) => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          '--rx',
          ((e.clientY - r.top) / r.height - 0.5) * -9 + 'deg',
        );
        e.currentTarget.style.setProperty(
          '--ry',
          ((e.clientX - r.left) / r.width - 0.5) * 9 + 'deg',
        );
        e.currentTarget.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
        e.currentTarget.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.setProperty('--rx', '0deg');
        e.currentTarget.style.setProperty('--ry', '0deg');
      }}
    >
      {children}
    </div>
  );
}
