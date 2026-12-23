import { useEffect, useRef } from 'react';

interface CustomCursorProps {
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
}

/**
 * Spring-damped custom electromagnetic crosshair cursor for fine-pointer desktops.
 * Zero React setState calls at 60Hz — mutates GPU-composited transform directly.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function CustomCursor({ pointerNdcRef }: CustomCursorProps) {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const finePointer =
      window.matchMedia('(pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!finePointer) return;

    const html = document.documentElement;
    html.classList.add('has-custom-cursor');

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let visible = false;
    let scale = 1;
    let targetScale = 1;
    let activeLabel = '';
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      targetX = e.clientX;
      targetY = e.clientY;
      visible = true;

      // Feed live normalized coordinates straight into Three.js particle field & dynamic light
      pointerNdcRef.current.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerNdcRef.current.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      pointerNdcRef.current.active = true;

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('a, button, [role="button"], [data-cursor], input, textarea, select');
      const customLabel = target?.closest('[data-cursor]')?.getAttribute('data-cursor') ?? '';

      if (target?.closest('input, textarea, select')) {
        targetScale = 0.6;
        activeLabel = '';
      } else if (customLabel) {
        targetScale = 2.05;
        activeLabel = customLabel;
      } else if (interactive) {
        targetScale = 1.55;
        activeLabel = '';
      } else {
        targetScale = 1.0;
        activeLabel = '';
      }
    };

    const onLeave = () => {
      visible = false;
      pointerNdcRef.current.active = false;
    };

    const onDown = () => {
      targetScale *= 0.82;
    };

    const onUp = () => {
      targetScale = Math.max(1, targetScale / 0.82);
    };

    const tick = () => {
      ringX += (targetX - ringX) * 0.16;
      ringY += (targetY - ringY) * 0.16;
      scale += (targetScale - scale) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.opacity = visible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.opacity = visible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${scale})`;
      }
      if (labelRef.current) {
        labelRef.current.textContent = activeLabel;
        labelRef.current.style.opacity = activeLabel && visible ? '1' : '0';
      }

      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      html.classList.remove('has-custom-cursor');
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [pointerNdcRef]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] hidden md:block" aria-hidden="true">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-9 w-9 rounded-full border border-[#F15A24]/75 bg-[#F15A24]/5 opacity-0 transition-opacity duration-200 flex items-center justify-center"
      >
        <span
          ref={labelRef}
          className="font-mono text-[8px] tracking-wider uppercase text-[#111317] dark:text-[#F3F5F7] opacity-0 whitespace-nowrap"
          style={{ transform: 'scale(0.5)' }}
        />
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-2 w-2 rounded-full bg-[#F15A24] opacity-0 transition-opacity duration-150"
      />
    </div>
  );
}
