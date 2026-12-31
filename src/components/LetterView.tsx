import { type CSSProperties, type MouseEvent, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { FriendProfile } from '../types';
import { FourPointStar, NotebookSketch, PaperPlaneSketch } from './CollegeDoodles';

interface LetterViewProps {
  profile: FriendProfile;
  onBack: () => void;
}

const POLAROID_FIREFLIES = [
  { left: '-10%', top: '12%', size: 5, color: '#F2DFB0', delay: '0s', dur: '6.8s' },
  { left: '96%', top: '20%', size: 4, color: '#A6D9BC', delay: '1.4s', dur: '7.6s' },
  { left: '-6%', top: '62%', size: 4, color: '#A6D9BC', delay: '2.2s', dur: '6.4s' },
  { left: '102%', top: '68%', size: 5, color: '#DFC484', delay: '0.8s', dur: '8.2s' },
  { left: '22%', top: '-5%', size: 4, color: '#FFF5DA', delay: '1.8s', dur: '7.2s' },
  { left: '78%', top: '101%', size: 4, color: '#F2DFB0', delay: '2.9s', dur: '6.9s' },
];

export function LetterView({ profile, onBack }: LetterViewProps) {
  const [isHoveringPhoto, setIsHoveringPhoto] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handlePhotoMove = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 7,
      ry: (px - 0.5) * 7,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100),
    });
  };

  return (
    <section className="relative mx-auto w-full max-w-6xl px-4 pb-24 pt-16 sm:px-6 sm:pt-14">
      <div className="animate-fade-in-up mb-8 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium tracking-[0.08em] text-[#DFC484] transition-colors hover:text-[#F2DFB0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#DFC484]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to envelope
        </button>
      </div>

      {/* Side-by-side layout: Left = Polaroid Photo, Right = Note */}
      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Left column: Polaroid with levitation, orbiting fireflies, breathing halo, 3D tilt, and glass sheen */}
        <div className="animate-polaroid-reveal lg:sticky lg:top-16 lg:col-span-4">
          <div className="relative mx-auto max-w-[360px]">
            {/* Breathing emerald & gold halo */}
            <div
              aria-hidden="true"
              className="animate-aurora-breathe pointer-events-none absolute -inset-5 rounded-3xl bg-[radial-gradient(circle,rgba(223,196,132,0.22)_0%,rgba(26,112,76,0.28)_50%,transparent_76%)] blur-2xl"
            />

            {/* Floating glowing fireflies around Polaroid */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
              {POLAROID_FIREFLIES.map((f, idx) => (
                <span
                  key={idx}
                  className="animate-firefly absolute rounded-full"
                  style={{
                    left: f.left,
                    top: f.top,
                    width: `${f.size}px`,
                    height: `${f.size}px`,
                    backgroundColor: f.color,
                    boxShadow: `0 0 12px ${f.color}`,
                    animationDelay: f.delay,
                    animationDuration: f.dur,
                  }}
                />
              ))}
            </div>

            <figure
              onMouseEnter={() => setIsHoveringPhoto(true)}
              onMouseMove={handlePhotoMove}
              onMouseLeave={() => {
                setIsHoveringPhoto(false);
                setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
              }}
              style={
                isHoveringPhoto
                  ? {
                      transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotate(0deg)`,
                    }
                  : undefined
              }
              className={`relative rounded-[4px] bg-[#F7F4EC] p-3.5 pb-6 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.85)] transition-transform duration-200 ease-out ${
                isHoveringPhoto ? '' : 'animate-polaroid-float'
              }`}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[-1.5deg] border border-[#DFD2B5]/60 bg-[#EFE5CF]/75 shadow-sm backdrop-blur-[1px]"
              />

              <div className="relative overflow-hidden rounded-[2px] border border-[#DDD7C5] bg-[#EAE6DA]">
                {profile.photoUrl ? (
                  <img
                    src={profile.photoUrl}
                    alt={`${profile.name}`}
                    loading="eager"
                    decoding="sync"
                    referrerPolicy="no-referrer"
                    className="block h-auto w-full object-contain"
                  />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center bg-[#E4ECE6] text-sm text-[#39614B]">
                    {profile.name}
                  </div>
                )}

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                >
                  <div className="animate-glass-sheen absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFF9EC]/24 to-transparent" />
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: isHoveringPhoto ? 1 : 0,
                    background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,228,0.22) 0%, transparent 56%)`,
                  }}
                />
              </div>

              <figcaption className="mt-4 text-center">
                <p className="font-display text-2xl font-medium italic text-[#16241D]">
                  {profile.name}
                </p>
                <p className="mt-0.5 text-xs text-[#4B5E54]">
                  {profile.subtitle}
                </p>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Right column: Full ruled notebook stationery letter */}
        <article
          className="bg-notebook-rules animate-letter-rise relative overflow-hidden rounded-xl border border-[#DFD4BC] bg-[#F7F4EC] px-6 py-9 text-[#16241D] shadow-[0_32px_78px_rgba(0,0,0,0.58)] sm:px-11 sm:py-12 lg:col-span-8"
          style={{ animationDelay: '100ms' }}
        >
          <div
            aria-hidden="true"
            className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-transparent via-[#FFF5DE]/40 to-transparent"
          />

          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#2D6B4F] via-[#DFC484] to-[#2D6B4F]"
          />

          <PaperPlaneSketch className="animate-plane-glide pointer-events-none absolute right-5 top-5 hidden h-9 w-11 text-[#2D6B4F]/32 sm:block" />
          <div
            aria-hidden="true"
            className="animate-float-slow pointer-events-none absolute bottom-6 right-6 hidden text-[#2D6B4F]/22 sm:block"
            style={{ '--float-rotate': '8deg', animationDelay: '1.2s' } as CSSProperties}
          >
            <NotebookSketch className="h-10 w-10" />
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-7 hidden w-px bg-[#2D6B4F]/22 sm:block"
          />

          <header className="relative mb-7 flex items-center border-b border-[#2D6B4F]/15 pb-3.5 sm:pl-4">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.04em] text-[#39614B]">
              <FourPointStar className="animate-twinkle h-3.5 w-3.5 text-[#B8924C]" />
              <span>New Year 2027</span>
            </div>
          </header>

          <div className="relative space-y-4.5 text-[15.5px] leading-[1.85] text-[#203228] sm:pl-4 sm:text-[16.5px]">
            {profile.letter.map((paragraph, index) => {
              const isGreeting = index === 0;
              const isHighlight = Boolean(paragraph.highlight);
              const isHolidayLine = paragraph.text.toLowerCase().includes('happy new year');

              if (paragraph.signature && paragraph.lines) {
                return (
                  <div
                    key={`${profile.id}-sig`}
                    className="animate-letter-rise pt-5"
                    style={{
                      animationDelay: `${Math.min(160 + index * 85, 1150)}ms`,
                    }}
                  >
                    <p className="text-[15px] text-[#3F564A]">
                      {paragraph.lines[0]}
                    </p>
                    <p className="relative mt-1 inline-block font-display text-3xl font-semibold text-[#16241D]">
                      <span>{paragraph.lines.slice(1).join(' ')}</span>
                      <span
                        aria-hidden="true"
                        className="animate-underline-draw absolute -bottom-0.5 left-0 block h-[1.5px] w-full rounded-full bg-[#C9A668]/80"
                        style={{ animationDelay: '1220ms' }}
                      />
                    </p>
                  </div>
                );
              }

              if (isHighlight) {
                return (
                  <div
                    key={`${profile.id}-${index}`}
                    className="animate-letter-rise animate-highlight-pulse relative my-3 overflow-hidden rounded-lg border border-[#2D6B4F]/30 bg-gradient-to-r from-[#2D6B4F]/14 via-[#DFC484]/22 to-[#2D6B4F]/10 px-5 py-4"
                    style={{
                      animationDelay: `${Math.min(160 + index * 85, 1050)}ms`,
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="animate-card-shimmer pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-[#FFF9EC]/50 to-transparent"
                    />
                    <FourPointStar
                      className="animate-twinkle pointer-events-none absolute right-3 top-2.5 h-3.5 w-3.5 text-[#C59E4F]"
                      style={{ animationDelay: '0.4s' }}
                    />
                    <p className="relative inline-block font-display text-2xl font-semibold tracking-tight text-[#113524] sm:text-[28px]">
                      <span>{paragraph.text}</span>
                      <span
                        aria-hidden="true"
                        className="animate-underline-draw mt-0.5 block h-[2.5px] w-full rounded-full bg-gradient-to-r from-[#1F5D40] via-[#C9A252] to-transparent"
                        style={{ animationDelay: '880ms' }}
                      />
                    </p>
                  </div>
                );
              }

              return (
                <p
                  key={`${profile.id}-${index}`}
                  className={`animate-letter-rise ${
                    isGreeting
                      ? 'font-display text-3xl font-semibold text-[#16241D]'
                      : isHolidayLine
                        ? 'relative block w-fit pt-2 font-display text-2xl font-semibold text-[#1E4733]'
                        : 'max-w-[65ch]'
                  }`}
                  style={{
                    animationDelay: `${Math.min(160 + index * 85, 1080)}ms`,
                  }}
                >
                  {paragraph.text}
                  {isHolidayLine && (
                    <span
                      aria-hidden="true"
                      className="animate-underline-draw mt-0.5 block h-[2px] w-full rounded-full bg-gradient-to-r from-[#2D6B4F] via-[#DFC484] to-transparent"
                      style={{ animationDelay: '1040ms' }}
                    />
                  )}
                </p>
              );
            })}
          </div>
        </article>
      </div>

      {/* Centered glowing closing quote finale with drifting stars */}
      <figure
        className="animate-letter-rise relative z-10 mt-16 px-2 pt-4 text-center"
        style={{ animationDelay: '520ms' }}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-6 flex justify-center gap-24">
          <span
            className="animate-particle-drift h-1.5 w-1.5 rounded-full bg-[#DFC484]"
            style={{ '--drift-x': '-14px', animationDelay: '0.2s' } as CSSProperties}
          />
          <span
            className="animate-particle-drift h-1.5 w-1.5 rounded-full bg-[#A6D9BC]"
            style={{ '--drift-x': '16px', animationDelay: '1.6s' } as CSSProperties}
          />
          <span
            className="animate-particle-drift h-1.5 w-1.5 rounded-full bg-[#F2DFB0]"
            style={{ '--drift-x': '10px', animationDelay: '2.8s' } as CSSProperties}
          />
        </div>

        <div className="mx-auto mb-6 flex max-w-md items-center justify-center gap-4">
          <span
            aria-hidden="true"
            className="animate-underline-draw h-px flex-1 bg-gradient-to-r from-transparent to-[#DFC484]/65"
            style={{ transformOrigin: 'right center', animationDelay: '640ms' }}
          />
          <FourPointStar className="animate-twinkle h-5 w-5 text-[#F2DFB0] drop-shadow-[0_0_12px_#F2DFB0]" />
          <span
            aria-hidden="true"
            className="animate-underline-draw h-px flex-1 bg-gradient-to-l from-transparent to-[#DFC484]/65"
            style={{ transformOrigin: 'left center', animationDelay: '640ms' }}
          />
        </div>
        <blockquote className="animate-quote-glow mx-auto max-w-3xl font-display text-2xl font-medium italic leading-[1.42] text-[#FFF4E0] [text-wrap:balance] sm:text-3xl">
          “{profile.finalQuote}”
        </blockquote>
      </figure>
    </section>
  );
}
