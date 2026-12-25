import React, { useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useThemeContext';

interface Droplet {
  x: number;
  y: number;
  radius: number;
  depth: number;
  speedY: number;
  speedX: number;
  baseOpacity: number;
  phase: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  opacity: number;
}

interface WaveConfig {
  amplitude: number;
  frequency: number;
  phase: number;
  speed: number;
  baseYPct: number;
  colorLight: string;
  colorDark: string;
  crestDark: string;
  crestLight: string;
}

/**
 * Premium water-themed background with subtle flowing river backdrop,
 * undulating multi-layer waves, 3D specular droplets, and gentle ripple rings.
 * Respects prefers-reduced-motion and stays lightweight on mobile.
 */
export const WaterBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = mediaQuery.matches;
    const onMotionChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
    };
    mediaQuery.addEventListener('change', onMotionChange);

    let rafId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // Lightweight particle count (even lower on small mobile screens)
    const count = width < 640 ? 22 : Math.min(46, Math.max(28, Math.floor(width / 38)));
    const droplets: Droplet[] = Array.from({ length: count }, () => {
      const depth = Math.random() < 0.4 ? 1 : Math.random() < 0.75 ? 2 : 3;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: depth === 1 ? 1.8 + Math.random() * 1.4 : depth === 2 ? 3.2 + Math.random() * 2.2 : 5 + Math.random() * 3.5,
        depth,
        speedY: -(depth * 0.14 + Math.random() * 0.22),
        speedX: (Math.random() - 0.5) * 0.18,
        baseOpacity: depth === 1 ? 0.18 : depth === 2 ? 0.28 : 0.36,
        phase: Math.random() * Math.PI * 2,
      };
    });

    const ripples: Ripple[] = [];
    let t = 0;

    const waves: WaveConfig[] = [
      {
        amplitude: 34,
        frequency: 0.0014,
        phase: 0,
        speed: 0.0055,
        baseYPct: 0.80,
        colorDark: 'rgba(2, 132, 199, 0.09)',
        colorLight: 'rgba(2, 132, 199, 0.06)',
        crestDark: 'rgba(125, 249, 255, 0.18)',
        crestLight: 'rgba(14, 165, 233, 0.22)',
      },
      {
        amplitude: 26,
        frequency: 0.0021,
        phase: 1.9,
        speed: 0.0085,
        baseYPct: 0.86,
        colorDark: 'rgba(13, 148, 136, 0.095)',
        colorLight: 'rgba(13, 148, 136, 0.055)',
        crestDark: 'rgba(24, 214, 192, 0.22)',
        crestLight: 'rgba(13, 148, 136, 0.18)',
      },
      {
        amplitude: 18,
        frequency: 0.0031,
        phase: 3.7,
        speed: 0.012,
        baseYPct: 0.92,
        colorDark: 'rgba(0, 200, 232, 0.11)',
        colorLight: 'rgba(56, 189, 248, 0.075)',
        crestDark: 'rgba(165, 243, 252, 0.28)',
        crestLight: 'rgba(56, 189, 248, 0.28)',
      },
    ];

    const spawnRipple = () => {
      ripples.push({
        x: Math.random() * width,
        y: height * (0.2 + Math.random() * 0.65),
        r: 4,
        maxR: 55 + Math.random() * 85,
        opacity: isDark ? 0.28 : 0.2,
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      // Gentle caustic light beam sweep
      if (!isReducedMotion) {
        const s1 = Math.sin(t * 0.005) * 140;
        const g1 = ctx.createLinearGradient(width * 0.18 + s1, 0, width * 0.55 + s1 * 0.4, height);
        g1.addColorStop(0, isDark ? 'rgba(0, 200, 232, 0.055)' : 'rgba(14, 165, 233, 0.05)');
        g1.addColorStop(0.5, isDark ? 'rgba(24, 214, 192, 0.025)' : 'rgba(20, 184, 166, 0.02)');
        g1.addColorStop(1, 'transparent');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, width, height);
      }

      // 3D concentric water ripples (subtle, sparse)
      if (!isReducedMotion && t % 110 === 0 && ripples.length < 4) {
        spawnRipple();
      }
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        if (!isReducedMotion) {
          rp.r += 0.55;
          rp.opacity *= 0.985;
        }
        if (rp.r >= rp.maxR || rp.opacity < 0.01) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(rp.x, rp.y);
        ctx.scale(1, 0.42); // subtle 3D perspective ellipse
        ctx.beginPath();
        ctx.arc(0, 0, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = isDark
          ? `rgba(0, 200, 232, ${rp.opacity})`
          : `rgba(2, 132, 199, ${rp.opacity})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      }

      // Flowing translucent ocean waves with glowing crests
      waves.forEach((w) => {
        if (!isReducedMotion) w.phase += w.speed;
        const baseY = height * w.baseYPct;

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += 18) {
          const y =
            baseY +
            Math.sin(x * w.frequency + w.phase) * w.amplitude +
            Math.cos(x * w.frequency * 0.6 - w.phase * 0.7) * (w.amplitude * 0.25);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = isDark ? w.colorDark : w.colorLight;
        ctx.fill();

        // Luminous wave crest line
        ctx.beginPath();
        for (let x = 0; x <= width; x += 18) {
          const y =
            baseY +
            Math.sin(x * w.frequency + w.phase) * w.amplitude +
            Math.cos(x * w.frequency * 0.6 - w.phase * 0.7) * (w.amplitude * 0.25);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = isDark ? w.crestDark : w.crestLight;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // 3D specular translucent water bubbles / droplets
      droplets.forEach((d) => {
        if (!isReducedMotion) {
          d.y += d.speedY;
          d.x += d.speedX + Math.sin(t * 0.01 + d.phase) * 0.14;
          if (d.y < -18) {
            d.y = height + 18;
            d.x = Math.random() * width;
          }
          if (d.x < -18) d.x = width + 18;
          if (d.x > width + 18) d.x = -18;
        }
        const op = d.baseOpacity;
        const grad = ctx.createRadialGradient(
          d.x - d.radius * 0.3,
          d.y - d.radius * 0.35,
          d.radius * 0.1,
          d.x,
          d.y,
          d.radius
        );
        if (isDark) {
          grad.addColorStop(0, `rgba(224, 242, 254, ${Math.min(0.85, op + 0.35)})`);
          grad.addColorStop(0.45, `rgba(0, 200, 232, ${op * 0.65})`);
          grad.addColorStop(1, 'rgba(6, 78, 128, 0.04)');
        } else {
          grad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.9, op + 0.4)})`);
          grad.addColorStop(0.55, `rgba(56, 189, 248, ${op * 0.55})`);
          grad.addColorStop(1, 'rgba(2, 132, 199, 0.06)');
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = isDark
          ? `rgba(125, 249, 255, ${op * 0.55})`
          : `rgba(14, 165, 233, ${op * 0.45})`;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      });

      t += 1;
      if (!isReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      mediaQuery.removeEventListener('change', onMotionChange);
    };
  }, [isDark]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-500"
    >
      {/* Complete backside rural water-scarcity landscape background */}
      <img
        src="/images/user-water-bg.jpg"
        alt=""
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ${
          isDark ? 'opacity-100 saturate-105' : 'opacity-95 saturate-100'
        }`}
      />

      {/* Balanced translucent overlay for crisp text readability */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? 'bg-gradient-to-br from-[#04101d]/55 via-[#071e30]/42 to-[#0b2330]/50'
            : 'bg-gradient-to-br from-[#eef5f8]/56 via-[#e6f0f4]/44 to-[#dde9ee]/52'
        }`}
      />

      {/* Subtle ambient turquoise & ocean blue glow pools */}
      <div
        className={`absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full blur-[120px] ${
          isDark ? 'bg-cyan-500/14' : 'bg-sky-400/18'
        }`}
      />
      <div
        className={`absolute -bottom-44 -right-44 w-[580px] h-[580px] rounded-full blur-[130px] ${
          isDark ? 'bg-teal-400/14' : 'bg-teal-400/16'
        }`}
      />

      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
    </div>
  );
};
