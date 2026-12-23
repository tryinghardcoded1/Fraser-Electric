import { useRef, type ReactNode } from 'react';

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  cursorLabel?: string;
  ariaLabel?: string;
}

/**
 * Lightweight GPU-composited 3D perspective tilt wrapper (zero React re-renders).
 */
export function TiltCard({
  children,
  className = '',
  onClick,
  cursorLabel,
  ariaLabel,
}: TiltCardProps) {
  const cardRef = useRef<HTMLButtonElement | HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateX(${(-py * 5.5).toFixed(2)}deg) rotateY(${(px * 6.5).toFixed(2)}deg) translate3d(0, -3px, 0)`;
  };

  const handleLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)';
  };

  if (onClick) {
    return (
      <button
        ref={(node) => {
          cardRef.current = node;
        }}
        type="button"
        onClick={onClick}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        data-cursor={cursorLabel}
        aria-label={ariaLabel}
        style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
        className={`text-left ${className}`}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      ref={(node) => {
        cardRef.current = node;
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      data-cursor={cursorLabel}
      style={{ transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)' }}
      className={className}
    >
      {children}
    </div>
  );
}
