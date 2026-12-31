import type { CSSProperties } from 'react';
import { FourPointStar } from './CollegeDoodles';

interface CountdownStageProps {
  count: number;
}

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = i % 2 === 0 ? 136 : 100;
  return {
    id: i,
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    size: i % 4 === 0 ? 13 : i % 2 === 0 ? 9 : 7,
    color: i % 3 === 0 ? '#FFF4D8' : i % 2 === 0 ? '#DFC484' : '#9ADBB7',
  };
});

export function CountdownStage({ count }: CountdownStageProps) {
  return (
    <section
      aria-live="assertive"
      aria-label={`Opening time capsule in ${count}`}
      className="animate-fade-in-up flex min-h-screen w-full flex-col items-center justify-center px-4 text-center"
    >
      <div className="relative flex h-[290px] w-[290px] items-center justify-center sm:h-[340px] sm:w-[340px]">
        {/* Soft breathing emerald & golden halo behind numeral */}
        <div
          aria-hidden="true"
          className="animate-star-halo pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(223,196,132,0.3)_0%,rgba(28,118,82,0.28)_48%,transparent_72%)] blur-2xl"
        />

        {/* Rotating thin outer gold orbit */}
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="animate-orbit-slow pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <circle
            cx="120"
            cy="120"
            r="112"
            fill="none"
            stroke="#DFC484"
            strokeOpacity="0.28"
            strokeWidth="0.9"
            strokeDasharray="3 8"
          />
          <circle cx="120" cy="8" r="3" fill="#F2DFB0" />
          <circle cx="120" cy="232" r="2.4" fill="#9ADBB7" fillOpacity="0.9" />
        </svg>

        {/* Counter-rotating sage orbit */}
        <svg
          viewBox="0 0 240 240"
          aria-hidden="true"
          className="animate-orbit-reverse pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] overflow-visible"
        >
          <circle
            cx="120"
            cy="120"
            r="102"
            fill="none"
            stroke="#9ADBB7"
            strokeOpacity="0.24"
            strokeWidth="0.8"
            strokeDasharray="2 10"
          />
          <circle cx="222" cy="120" r="2.2" fill="#9ADBB7" />
          <circle cx="18" cy="120" r="2.2" fill="#DFC484" />
        </svg>

        {/* Continuous draining emerald-to-gold progress ring */}
        <svg
          viewBox="0 0 220 220"
          aria-hidden="true"
          className="pointer-events-none absolute h-[220px] w-[220px] -rotate-90 sm:h-[256px] sm:w-[256px]"
        >
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke="#DFC484"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke="url(#emeraldGoldRing)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeDasharray="565.48"
            strokeDashoffset="0"
            className="animate-countdown-drain"
          />
          <defs>
            <linearGradient id="emeraldGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9ADBB7" />
              <stop offset="52%" stopColor="#DFC484" />
              <stop offset="100%" stopColor="#F2DFB0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Per-beat expanding shockwave rings & four-point star bursts */}
        <div
          key={`fx-${count}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <span className="animate-countdown-shockwave absolute h-40 w-40 rounded-full border border-[#F2DFB0]/70 sm:h-44 sm:w-44" />
          <span
            className="animate-countdown-shockwave absolute h-40 w-40 rounded-full border border-[#9ADBB7]/55 sm:h-44 sm:w-44"
            style={{ animationDelay: '90ms' }}
          />
          <div className="relative h-0 w-0">
            {SPARKS.map((s) => (
              <span
                key={s.id}
                className="animate-spark-burst absolute left-0 top-0"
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
        </div>

        {/* Crisp solid champagne-gold numeral */}
        <span
          key={`num-${count}`}
          className="animate-countdown-pop relative select-none font-display text-[7.5rem] font-semibold leading-none text-[#FFF4DA] sm:text-[9.2rem]"
          style={{
            textShadow:
              '0 0 28px rgba(223, 196, 132, 0.72), 0 0 58px rgba(46, 160, 112, 0.42)',
          }}
        >
          {count}
        </span>
      </div>

      <p className="mt-6 text-[11px] font-medium tracking-[0.26em] text-[#DFC484] uppercase">
        Unfolding your note
      </p>
    </section>
  );
}
