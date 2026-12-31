import type { CSSProperties } from 'react';
import { Lock, LockOpen } from 'lucide-react';
import { FourPointStar } from './CollegeDoodles';

interface HeroEnvelopeProps {
  recipientName: string;
  title: string;
  subtitle: string;
  isLocked: boolean;
  isOpening?: boolean;
  shakeKey?: number;
  lockMessage?: string | null;
  onAction: () => void;
  actionDisabled?: boolean;
}

const BURST_SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const dist = i % 2 === 0 ? 175 : 122;
  return {
    id: i,
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    size: i % 3 === 0 ? 13 : 8,
    color: i % 3 === 0 ? '#FFF6DF' : i % 2 === 0 ? '#DFC484' : '#A6D9BC',
  };
});

export function HeroEnvelope({
  recipientName,
  title,
  subtitle,
  isLocked,
  isOpening = false,
  shakeKey = 0,
  lockMessage = null,
  onAction,
  actionDisabled = false,
}: HeroEnvelopeProps) {
  return (
    <div className="relative flex flex-col items-center">
      {/* Recipient name flanked by hairline gold dividers */}
      <div className="animate-fade-in-up mb-6 flex items-center gap-4">
        <span
          aria-hidden="true"
          className="animate-underline-draw h-px w-12 bg-gradient-to-r from-transparent to-[#DFC484]/65"
          style={{ transformOrigin: 'right center' }}
        />
        <span className="font-sans text-[11px] font-medium tracking-[0.26em] text-[#DFC484]">
          {recipientName.toUpperCase()}
        </span>
        <span
          aria-hidden="true"
          className="animate-underline-draw h-px w-12 bg-gradient-to-l from-transparent to-[#DFC484]/65"
          style={{ transformOrigin: 'left center' }}
        />
      </div>

      {/* Centered emerald keepsake envelope with 3D double-door gatefold split opening */}
      <div
        key={shakeKey}
        className={`relative flex items-center justify-center ${
          isOpening
            ? 'animate-envelope-bloom-out'
            : shakeKey > 0
              ? 'animate-envelope-shake'
              : 'animate-envelope-float'
        }`}
      >
        {/* Breathing emerald aura */}
        <div
          aria-hidden="true"
          className="animate-aurora-breathe pointer-events-none absolute h-[280px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(24,114,76,0.34)_0%,rgba(223,196,132,0.12)_50%,transparent_75%)] blur-2xl"
        />

        {/* Radiant golden portal blooming open when doors split */}
        {isOpening && (
          <div
            aria-hidden="true"
            className="animate-portal-bloom pointer-events-none absolute z-10 h-[260px] w-[340px] rounded-full bg-[radial-gradient(circle,rgba(255,244,214,0.65)_0%,rgba(223,196,132,0.38)_36%,rgba(34,140,96,0.22)_65%,transparent_80%)] blur-xl"
          />
        )}

        {/* Outer rotating orbit */}
        <svg
          aria-hidden="true"
          viewBox="0 0 380 380"
          fill="none"
          className="animate-orbit-slow pointer-events-none absolute h-[320px] w-[320px] text-[#DFC484]/20 sm:h-[380px] sm:w-[380px]"
        >
          <circle cx="190" cy="190" r="154" stroke="currentColor" strokeWidth="0.85" />
          <circle
            cx="190"
            cy="190"
            r="176"
            stroke="currentColor"
            strokeWidth="0.7"
            strokeDasharray="3 7"
          />
          <circle cx="190" cy="36" r="3" fill="#F2DFB0" />
          <circle cx="190" cy="344" r="2.2" fill="#A6D9BC" />
        </svg>

        {/* Inner counter-rotating orbit */}
        <svg
          aria-hidden="true"
          viewBox="0 0 320 320"
          fill="none"
          className="animate-orbit-reverse pointer-events-none absolute h-[250px] w-[250px] text-[#A6D9BC]/18 sm:h-[296px] sm:w-[296px]"
        >
          <circle cx="160" cy="160" r="136" stroke="currentColor" strokeWidth="0.7" strokeDasharray="2 9" />
          <circle cx="296" cy="160" r="2.4" fill="#A6D9BC" />
          <circle cx="24" cy="160" r="2" fill="#DFC484" />
        </svg>

        {/* Double shockwave rings + radial star burst on unlock */}
        {isOpening && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center">
            <span className="animate-countdown-shockwave absolute h-28 w-28 rounded-full border border-[#F2DFB0]/80" />
            <span
              className="animate-countdown-shockwave absolute h-28 w-28 rounded-full border border-[#A6D9BC]/60"
              style={{ animationDelay: '90ms' }}
            />
            {BURST_SPARKS.map((s) => (
              <span
                key={s.id}
                className="animate-spark-burst absolute left-1/2 top-1/2"
                style={
                  {
                    '--burst-x': `${s.x}px`,
                    '--burst-y': `${s.y}px`,
                    color: s.color,
                  } as CSSProperties
                }
              >
                <FourPointStar style={{ width: s.size, height: s.size }} />
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={onAction}
          disabled={actionDisabled}
          aria-label={isLocked ? `Envelope locked for ${recipientName}` : `Open envelope for ${recipientName}`}
          className="group relative h-[208px] w-[304px] cursor-pointer rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#DFC484] disabled:opacity-95 sm:h-[224px] sm:w-[348px]"
          style={{ perspective: '1200px' }}
        >
          <div className="relative h-full w-full">
            {/* Inner glowing cream parchment card emerging straight toward the viewer */}
            <div
              aria-hidden="true"
              className={`absolute inset-x-4 inset-y-4 z-10 flex flex-col items-center justify-center rounded-[6px] border border-[#DFC484]/75 bg-gradient-to-b from-[#FFFDF7] to-[#F4EFE0] px-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] ${
                isOpening ? 'animate-card-zoom-emerge' : 'opacity-0'
              }`}
            >
              <FourPointStar className="mb-2 h-4 w-4 text-[#C59D4B]" />
              <p className="font-display text-2xl font-semibold text-[#16241D]">
                Hey {recipientName}!
              </p>
              <div className="mt-2.5 h-px w-20 bg-[#C9A668]/55" />
            </div>

            {/* LEFT 3D Gatefold Wing */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 overflow-hidden rounded-l-[6px] border border-r border-[#DFC484]/46 border-r-[#DFC484]/25 bg-gradient-to-br from-[#0B2C20] via-[#072017] to-[#051811] shadow-[0_28px_60px_-16px_rgba(0,0,0,0.85)] ${
                isOpening ? 'animate-gatefold-left' : ''
              }`}
            >
              <div className="animate-card-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F2DFB0]/14 to-transparent" />
              <svg viewBox="0 0 174 224" preserveAspectRatio="none" className="h-full w-full">
                <line x1="0" y1="0" x2="174" y2="112" stroke="#DFC484" strokeOpacity="0.52" strokeWidth="1" />
                <line x1="0" y1="224" x2="174" y2="112" stroke="#DFC484" strokeOpacity="0.22" strokeWidth="0.9" />
              </svg>
            </div>

            {/* RIGHT 3D Gatefold Wing */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 overflow-hidden rounded-r-[6px] border border-l border-[#DFC484]/46 border-l-[#DFC484]/25 bg-gradient-to-bl from-[#0B2C20] via-[#072017] to-[#051811] shadow-[0_28px_60px_-16px_rgba(0,0,0,0.85)] ${
                isOpening ? 'animate-gatefold-right' : ''
              }`}
            >
              <div className="animate-card-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#F2DFB0]/14 to-transparent" />
              <svg viewBox="0 0 174 224" preserveAspectRatio="none" className="h-full w-full">
                <line x1="174" y1="0" x2="0" y2="112" stroke="#DFC484" strokeOpacity="0.52" strokeWidth="1" />
                <line x1="174" y1="224" x2="0" y2="112" stroke="#DFC484" strokeOpacity="0.22" strokeWidth="0.9" />
              </svg>
            </div>

            {/* Center spinning golden seal release */}
            <span
              className={`absolute left-1/2 top-1/2 z-30 flex h-12 w-12 items-center justify-center ${
                isOpening
                  ? 'animate-seal-spin-release'
                  : '-translate-x-1/2 -translate-y-1/2 transition-transform duration-300 group-hover:scale-110'
              }`}
            >
              <span
                aria-hidden="true"
                className="animate-ring-expand pointer-events-none absolute inset-0 rounded-full border border-[#F2DFB0]/55"
              />
              <span className="animate-seal-glow relative flex h-12 w-12 items-center justify-center rounded-full border border-[#F2DFB0]/75 bg-gradient-to-br from-[#F2DFB0] via-[#DFC484] to-[#B09250] text-[#11241B]">
                {isLocked ? (
                  <Lock className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                ) : (
                  <LockOpen className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                )}
              </span>
            </span>

            {/* Inscribed bottom label fading cleanly as doors swing open */}
            <div
              className={`pointer-events-none absolute inset-x-0 bottom-5 z-30 px-4 text-center transition-opacity duration-300 ${
                isOpening ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <p className="font-display text-xl font-medium leading-tight text-[#F4F3EE] sm:text-[22px]">
                {title}
              </p>
              <p className="mt-1 font-display text-sm italic text-[#DFC484]/85">
                {subtitle}
              </p>
            </div>
          </div>
        </button>
      </div>

      {lockMessage && (
        <p
          role="status"
          aria-live="polite"
          className="animate-fade-in-up mt-5 text-xs font-medium tracking-[0.02em] text-[#F2DFB0]"
        >
          {lockMessage}
        </p>
      )}
    </div>
  );
}
