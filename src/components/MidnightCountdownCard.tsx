import { useEffect, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';

interface MidnightCountdownCardProps {
  isUnlocked: boolean;
}

function getTargetMidnight(): number {
  return new Date(2027, 0, 1, 0, 0, 0, 0).getTime();
}

function computeCountdown() {
  const target = getTargetMidnight();
  const now = Date.now();
  const diff = Math.max(0, target - now);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const startOfEve = new Date(2026, 11, 31, 0, 0, 0, 0).getTime();
  const span = Math.max(1, target - startOfEve);
  const elapsed = Math.min(span, Math.max(0, now - startOfEve));
  const progress = Math.round((elapsed / span) * 100);

  return { days, hours, minutes, seconds, progress, reached: diff === 0 };
}

function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function MidnightCountdownCard({ isUnlocked }: MidnightCountdownCardProps) {
  const [countdown, setCountdown] = useState(() => computeCountdown());

  useEffect(() => {
    const id = window.setInterval(() => setCountdown(computeCountdown()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const progressWidth = isUnlocked ? 100 : Math.max(8, countdown.progress);

  return (
    <div className="animate-fade-in-up flex flex-col items-center gap-3 text-center">
      <p className="font-sans text-[11px] font-semibold tracking-[0.26em] text-[#DFC484]">
        THE 12:00 TIME CAPSULE
      </p>

      <p className="inline-flex items-center gap-1.5 text-xs text-[#C7D6CE]/85">
        {isUnlocked ? (
          <>
            <Unlock className="animate-twinkle h-3 w-3 text-[#DFC484]" aria-hidden="true" />
            <span className="text-[#F2DFB0]">Unlocked · Happy New Year 2027</span>
          </>
        ) : (
          <>
            <Lock className="h-3 w-3 text-[#DFC484]/85" aria-hidden="true" />
            <span>Opens at 12:00 AM tonight · January 1, 2027</span>
          </>
        )}
      </p>

      <div className="relative">
        {/* Soft breathing emerald & gold glow behind countdown box */}
        <div
          aria-hidden="true"
          className="animate-aurora-breathe pointer-events-none absolute -inset-3 rounded-3xl bg-[radial-gradient(circle,rgba(223,196,132,0.16)_0%,rgba(24,108,72,0.2)_55%,transparent_78%)] blur-xl"
        />

        <div
          aria-label="Countdown to 12:00 AM January 1, 2027"
          className="relative mt-1 overflow-hidden rounded-2xl border border-[#DFC484]/28 bg-[#061811]/78 px-6 py-4 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-8"
        >
          {/* Shimmer sweep */}
          <div
            aria-hidden="true"
            className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#F2DFB0]/18 to-transparent"
          />

          <div className="relative flex items-center gap-3 sm:gap-5">
            {[
              { label: 'DAYS', value: pad(countdown.days), animate: false },
              { label: 'HOURS', value: pad(countdown.hours), animate: false },
              { label: 'MINUTES', value: pad(countdown.minutes), animate: false },
              {
                label: 'SECONDS',
                value: pad(countdown.seconds),
                animate: true,
              },
            ].map((unit, idx) => (
              <div key={unit.label} className="flex items-center gap-3 sm:gap-5">
                {idx > 0 && (
                  <span
                    aria-hidden="true"
                    className="animate-colon-blink -mt-4 font-mono text-sm text-[#DFC484]/65"
                  >
                    :
                  </span>
                )}
                <div className="min-w-[44px] space-y-1 text-center sm:min-w-[52px]">
                  <span
                    key={unit.animate ? countdown.seconds : unit.label}
                    className={`block font-display text-3xl font-medium leading-none tabular-nums text-[#F4F3EE] sm:text-[34px] ${
                      unit.animate ? 'animate-digit-tick' : ''
                    }`}
                  >
                    {unit.value}
                  </span>
                  <span className="block font-sans text-[9px] font-medium tracking-[0.18em] text-[#A9BEB3]/75">
                    {unit.label}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#DFC484]/15">
            <div
              className="relative h-full bg-gradient-to-r from-[#85BFA0] via-[#DFC484] to-[#F2DFB0] transition-all duration-1000 ease-linear"
              style={{ width: `${progressWidth}%` }}
            >
              <span className="animate-progress-spark absolute right-0 top-1/2 h-2 w-2 rounded-full bg-[#FFF7E2] shadow-[0_0_10px_#F2DFB0]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
