import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SafeImage } from './SafeImage';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function supportsFinePointer(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(pointer: fine)').matches;
}

interface Reveal3DProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function Reveal3D({ children, className = '', delayMs = 0 }: Reveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -20px 0px' }
    );
    observer.observe(node);

    // Safety fallback so scrolled sections never remain hidden in headless renders
    const fallbackTimer = window.setTimeout(() => {
      setVisible(true);
      observer.disconnect();
    }, 900);

    return () => {
      observer.disconnect();
      window.clearTimeout(fallbackTimer);
    };
  }, [visible]);

  return (
    <div
      ref={ref}
      style={{
        transitionProperty: 'transform, opacity',
        transitionDuration: '720ms',
        transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
        transitionDelay: `${delayMs}ms`,
        transform: visible
          ? 'perspective(1200px) translate3d(0, 0, 0) rotateX(0deg) scale(1)'
          : 'perspective(1200px) translate3d(0, 22px, -12px) rotateX(4.5deg) scale(0.985)',
        opacity: visible ? 1 : 0,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  liftPx?: number;
}

export function Tilt3DCard({
  children,
  className = '',
  maxTiltDeg = 6,
  liftPx = 6,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; active: boolean }>({
    rx: 0,
    ry: 0,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !supportsFinePointer()) return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * (maxTiltDeg * 2);
    const rx = (0.5 - py) * (maxTiltDeg * 2);
    setTilt({ rx, ry, active: true });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: tilt.active
          ? `perspective(1100px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -${liftPx}px, 12px)`
          : 'perspective(1100px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
        transition: tilt.active
          ? 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 260ms ease'
          : 'transform 520ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 360ms ease',
      }}
      className={`card-3d-sheen will-change-transform transition-shadow duration-300 hover:shadow-[0_24px_48px_-16px_rgba(39,19,22,0.18)] ${className}`}
    >
      {children}
    </div>
  );
}

interface ArchitecturalHero3DShowcaseProps {
  primaryImage: string;
  secondaryImage: string;
  primaryAlt: string;
  secondaryAlt: string;
  eyebrow: string;
  captionTitle: string;
  captionSubtitle: string;
  fallbackGradient?: string;
}

export function ArchitecturalHero3DShowcase({
  primaryImage,
  secondaryImage,
  primaryAlt,
  secondaryAlt,
  eyebrow,
  captionTitle,
  captionSubtitle,
  fallbackGradient,
}: ArchitecturalHero3DShowcaseProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [angles, setAngles] = useState<{ rx: number; ry: number; hovering: boolean }>({
    rx: 3,
    ry: -7,
    hovering: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion() || !supportsFinePointer()) return;
    const node = frameRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = -6 + (px - 0.5) * 14;
    const rx = 2 + (0.5 - py) * 12;
    setAngles({ rx, ry, hovering: true });
  };

  const handlePointerLeave = () => {
    setAngles({ rx: 3, ry: -7, hovering: false });
  };

  return (
    <div
      ref={frameRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="perspective-1200 relative w-full max-w-[460px] mx-auto select-none"
    >
      <div
        className={`preserve-3d relative ${!angles.hovering ? 'animate-float-3d' : ''}`}
        style={{
          transform: `rotateX(${angles.rx.toFixed(2)}deg) rotateY(${angles.ry.toFixed(2)}deg)`,
          transition: angles.hovering
            ? 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Architectural brass corner alignment ticks */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute -inset-3 pointer-events-none"
          style={{ transform: 'translate3d(0, 0, 14px)' }}
        >
          <span className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#C8A878]/75" />
          <span className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#C8A878]/75" />
          <span className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#C8A878]/75" />
          <span className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#C8A878]/75" />
        </div>

        {/* Back architectural chamfer shadow plane */}
        <div
          aria-hidden="true"
          className="absolute inset-0 translate-x-4 translate-y-4 bg-[#5D121D]/75 border border-[#C8A878]/35 shadow-2xl"
          style={{ transform: 'translate3d(18px, 18px, -38px)' }}
        />

        {/* Mid architectural primary frame */}
        <div
          className="relative aspect-[4/5] w-full bg-[#24080D] border border-[#C8A878]/40 overflow-hidden shadow-[0_36px_80px_-14px_rgba(0,0,0,0.72)]"
          style={{ transform: 'translateZ(0px)' }}
        >
          <SafeImage
            src={primaryImage}
            alt={primaryAlt}
            loading="eager"
            fallbackGradient={fallbackGradient}
            className="w-full h-full object-cover transition-transform duration-700"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#1B060A]/92 via-[#1E070B]/22 to-white/10 pointer-events-none"
          />

          <div
            className="absolute bottom-5 left-5 right-5 pt-4 border-t border-[#C8A878]/35 text-white"
            style={{ transform: 'translateZ(26px)' }}
          >
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#E6CFA8] font-medium">
              {eyebrow}
            </p>
            <p className="font-serif text-2xl leading-tight font-normal mt-1">
              {captionTitle}
            </p>
            <p className="text-xs text-white/80 mt-1">{captionSubtitle}</p>
          </div>
        </div>

        {/* Floating foreground inset slab sample */}
        <div
          className="hidden sm:block absolute -top-6 -left-8 w-36 h-44 bg-[#FCFBF9] p-1.5 border border-[#C8A878]/60 shadow-[0_26px_50px_-10px_rgba(0,0,0,0.6)] animate-float-3d-offset"
        >
          <div className="w-full h-full overflow-hidden bg-[#3B0A11]">
            <SafeImage
              src={secondaryImage}
              alt={secondaryAlt}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
