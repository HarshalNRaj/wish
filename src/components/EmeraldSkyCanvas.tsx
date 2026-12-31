import { useEffect, useRef } from 'react';

interface BokehDot {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  swayAmp: number;
  swayFreq: number;
  alpha: number;
  phase: number;
  hue: 'gold' | 'sage' | 'ivory';
}

interface Burst {
  x: number;
  y: number;
  maxRadius: number;
  rays: number;
  age: number;
  life: number;
  hue: 'sage' | 'gold' | 'ivory';
  rotation: number;
  doubleRing: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
}

interface ClickSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  age: number;
  life: number;
  color: string;
}

export function EmeraldSkyCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;
    let dots: BokehDot[] = [];
    let bursts: Burst[] = [];
    let meteors: Meteor[] = [];
    let clickSparks: ClickSpark[] = [];
    let burstTimer = 0;
    let meteorTimer = 0;

    const createDots = () => {
      const count = Math.max(85, Math.min(165, Math.floor((width * height) / 9800)));
      dots = Array.from({ length: count }, (_, i) => {
        const pick = i % 5 === 0 ? 'sage' : i % 3 === 0 ? 'ivory' : 'gold';
        const isBokeh = Math.random() > 0.78;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: isBokeh ? 2.6 + Math.random() * 2.8 : 0.8 + Math.random() * 1.5,
          vy: -(0.08 + Math.random() * 0.24),
          vx: (Math.random() - 0.5) * 0.1,
          swayAmp: 0.1 + Math.random() * 0.28,
          swayFreq: 0.5 + Math.random() * 1.1,
          alpha: isBokeh ? 0.2 + Math.random() * 0.28 : 0.32 + Math.random() * 0.58,
          phase: Math.random() * Math.PI * 2,
          hue: pick,
        };
      });
    };

    const spawnBurst = (customX?: number, customY?: number, customMax?: number) => {
      const x = customX ?? width * (0.08 + Math.random() * 0.84);
      const y = customY ?? height * (0.1 + Math.random() * 0.55);
      if (customX === undefined && x > width * 0.32 && x < width * 0.68 && y > height * 0.24 && y < height * 0.72) {
        return;
      }
      const hues: Array<'sage' | 'gold' | 'ivory'> = ['sage', 'gold', 'ivory'];
      bursts.push({
        x,
        y,
        maxRadius: customMax ?? 26 + Math.random() * 44,
        rays: Math.random() > 0.45 ? 14 : 10,
        age: 0,
        life: 2.8 + Math.random() * 1.6,
        hue: hues[Math.floor(Math.random() * hues.length)],
        rotation: Math.random() * Math.PI,
        doubleRing: Math.random() > 0.4,
      });
    };

    const spawnMeteor = () => {
      const fromRight = Math.random() > 0.25;
      const startX = fromRight ? width * (0.55 + Math.random() * 0.42) : width * (0.08 + Math.random() * 0.25);
      const startY = height * (0.04 + Math.random() * 0.28);
      meteors.push({
        x: startX,
        y: startY,
        vx: fromRight ? -(3.2 + Math.random() * 1.4) : 3.0 + Math.random() * 1.2,
        vy: 1.1 + Math.random() * 0.8,
        age: 0,
        life: 1.25 + Math.random() * 0.4,
      });
    };

    const spawnClickFirework = (x: number, y: number) => {
      if (prefersReducedMotion) return;
      spawnBurst(x, y, 42 + Math.random() * 20);
      const palette = ['#F2DFB0', '#DFC484', '#A6D9BC', '#FFF8E6'];
      for (let i = 0; i < 16; i++) {
        const angle = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.22;
        const speed = 1.4 + Math.random() * 2.8;
        clickSparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.6 + Math.random() * 2.2,
          age: 0,
          life: 0.75 + Math.random() * 0.45,
          color: palette[i % palette.length],
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createDots();
    };

    resize();

    // Seed several lively initial starbursts around the frame
    spawnBurst(width * 0.74, height * 0.22, 38);
    spawnBurst(width * 0.86, height * 0.32, 50);
    spawnBurst(width * 0.14, height * 0.26, 30);
    spawnBurst(width * 0.2, height * 0.74, 34);
    spawnBurst(width * 0.82, height * 0.72, 30);

    const drawFrame = (timeSec: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);

      // Soft breathing emerald aurora sweeps
      const pulse = 0.5 + 0.5 * Math.sin(timeSec * 0.45);
      const gCenter = ctx.createRadialGradient(
        width * 0.5,
        height * (0.46 + 0.04 * Math.sin(timeSec * 0.3)),
        10,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.65,
      );
      gCenter.addColorStop(0, `rgba(28, 114, 78, ${0.28 + pulse * 0.14})`);
      gCenter.addColorStop(0.45, `rgba(10, 46, 32, ${0.2 + pulse * 0.08})`);
      gCenter.addColorStop(1, 'rgba(4, 14, 10, 0)');
      ctx.fillStyle = gCenter;
      ctx.fillRect(0, 0, width, height);

      const gRight = ctx.createRadialGradient(
        width * 0.84,
        height * 0.2,
        10,
        width * 0.84,
        height * 0.2,
        Math.max(width, height) * 0.36,
      );
      gRight.addColorStop(0, `rgba(166, 217, 188, ${0.08 + (1 - pulse) * 0.06})`);
      gRight.addColorStop(1, 'rgba(4, 14, 10, 0)');
      ctx.fillStyle = gRight;
      ctx.fillRect(0, 0, width, height);

      // Floating swaying fireflies & bokeh
      for (const dot of dots) {
        if (!prefersReducedMotion) {
          dot.x += dot.vx + Math.sin(timeSec * dot.swayFreq + dot.phase) * dot.swayAmp;
          dot.y += dot.vy;
          if (dot.y < -14) {
            dot.y = height + 14;
            dot.x = Math.random() * width;
          }
          if (dot.x < -14) dot.x = width + 14;
          if (dot.x > width + 14) dot.x = -14;
        }

        const twinkle = 0.52 + 0.48 * Math.sin(timeSec * 2.0 + dot.phase);
        const a = dot.alpha * twinkle;

        const color =
          dot.hue === 'sage'
            ? `rgba(170, 232, 198, ${a})`
            : dot.hue === 'ivory'
              ? `rgba(246, 244, 234, ${a})`
              : `rgba(235, 206, 140, ${a})`;

        if (dot.r > 2.4) {
          const bg = ctx.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, dot.r * 3.1);
          bg.addColorStop(0, color);
          bg.addColorStop(1, 'rgba(232, 204, 138, 0)');
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.r * 3.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, dot.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Double-ring geometric starburst fireworks
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        if (!prefersReducedMotion) {
          b.age += dt;
        } else {
          b.age = b.life * 0.42;
        }
        const t = Math.min(1, b.age / b.life);
        const eased = 1 - Math.pow(1 - t, 3);
        const currentRadius = b.maxRadius * eased;
        const opacity = t < 0.2 ? t / 0.2 : Math.pow(1 - (t - 0.2) / 0.8, 1.3);

        const rgb =
          b.hue === 'sage'
            ? '166, 224, 192'
            : b.hue === 'ivory'
              ? '248, 244, 230'
              : '234, 206, 142';

        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rotation + t * 0.22);

        for (let r = 0; r < b.rays; r++) {
          const angle = (Math.PI * 2 * r) / b.rays;
          const rayScale = r % 2 === 0 ? 1 : 0.65;
          const len = currentRadius * rayScale;
          const x2 = Math.cos(angle) * len;
          const y2 = Math.sin(angle) * len;

          ctx.strokeStyle = `rgba(${rgb}, ${opacity * 0.6})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 4, Math.sin(angle) * 4);
          ctx.lineTo(x2, y2);
          ctx.stroke();

          ctx.fillStyle = `rgba(255, 250, 236, ${opacity * 0.92})`;
          ctx.beginPath();
          ctx.arc(x2, y2, r % 2 === 0 ? 1.8 : 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        if (b.doubleRing) {
          ctx.strokeStyle = `rgba(${rgb}, ${opacity * 0.26})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.arc(0, 0, currentRadius * 0.56, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();

        if (!prefersReducedMotion && b.age >= b.life) {
          bursts.splice(i, 1);
        }
      }

      // Shooting star comets
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.age += dt;
        m.x += m.vx;
        m.y += m.vy;
        const t = Math.min(1, m.age / m.life);
        const alpha = (1 - t) * 0.82;

        const grad = ctx.createLinearGradient(
          m.x,
          m.y,
          m.x - m.vx * 28,
          m.y - m.vy * 28,
        );
        grad.addColorStop(0, `rgba(255, 248, 224, ${alpha})`);
        grad.addColorStop(0.35, `rgba(223, 196, 132, ${alpha * 0.72})`);
        grad.addColorStop(0.7, `rgba(166, 222, 192, ${alpha * 0.35})`);
        grad.addColorStop(1, 'rgba(166, 222, 192, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 28, m.y - m.vy * 28);
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 250, 232, ${alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.9, 0, Math.PI * 2);
        ctx.fill();

        if (m.age >= m.life) {
          meteors.splice(i, 1);
        }
      }

      // Interactive click stardust sparks
      for (let i = clickSparks.length - 1; i >= 0; i--) {
        const s = clickSparks[i];
        s.age += dt;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.vy += 0.02;
        const alpha = Math.max(0, 1 - s.age / s.life);

        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        if (s.age >= s.life) {
          clickSparks.splice(i, 1);
        }
      }
    };

    let lastTime = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!prefersReducedMotion) {
        burstTimer += dt;
        meteorTimer += dt;
        if (burstTimer > 1.35) {
          burstTimer = 0;
          if (bursts.length < 7) spawnBurst();
        }
        if (meteorTimer > 3.6) {
          meteorTimer = 0;
          spawnMeteor();
        }
      }

      drawFrame(now / 1000, dt);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      // Launch a subtle stardust burst wherever the user clicks/taps
      spawnClickFirework(e.clientX, e.clientY);
    };

    if (prefersReducedMotion) {
      drawFrame(0, 0);
    } else {
      rafId = window.requestAnimationFrame(loop);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
