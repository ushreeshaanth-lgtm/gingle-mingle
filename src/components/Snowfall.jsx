import { useEffect, useRef } from 'react';

/**
 * Global gentle snowfall + desktop-only subtle cursor-following snowflakes.
 * Uses a single lightweight 2D canvas with pointer-events: none so it never
 * interferes with buttons, dragging, or mobile scrolling.
 */
export default function Snowfall({ intensity = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Detect desktop fine pointer; disable cursor effect on mobile/touch
    const isDesktopPointer =
      window.matchMedia('(pointer: fine)').matches &&
      !('ontouchstart' in window && navigator.maxTouchPoints > 0 && width < 1024);

    const isMobile = width < 768;
    const baseCount = intensity === 'gift' ? 58 : 72;
    const flakeCount = isMobile ? Math.floor(baseCount * 0.65) : baseCount;

    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1.1 + Math.random() * 2.5,
      speedY: 0.35 + Math.random() * 0.85,
      speedX: (Math.random() - 0.5) * 0.35,
      opacity: 0.25 + Math.random() * 0.55,
      swayOffset: Math.random() * Math.PI * 2,
      swaySpeed: 0.008 + Math.random() * 0.015,
    }));

    // Subtle cursor-following snowflakes (desktop only)
    const cursorFlakes = [];
    const MAX_CURSOR_FLAKES = 26;
    let lastSpawn = 0;

    const handleMouseMove = (e) => {
      if (!isDesktopPointer) return;
      const now = performance.now();
      if (now - lastSpawn < 38) return;
      lastSpawn = now;

      if (cursorFlakes.length >= MAX_CURSOR_FLAKES) {
        cursorFlakes.shift();
      }
      const isGold = Math.random() < 0.28;
      cursorFlakes.push({
        x: e.clientX + (Math.random() - 0.5) * 14,
        y: e.clientY + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.7,
        vy: 0.45 + Math.random() * 0.75,
        size: 2.2 + Math.random() * 2.8,
        alpha: 0.85,
        decay: 0.014 + Math.random() * 0.01,
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.05,
        isGold,
      });
    };

    const drawSnowflakeStar = (x, y, size, rotation, color, alpha) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const angle = (i * Math.PI) / 3;
        const dx = Math.cos(angle) * size;
        const dy = Math.sin(angle) * size;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // Ambient falling snow
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.swayOffset += f.swaySpeed;
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(f.swayOffset) * 0.25;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        ctx.fill();
      }

      // Desktop cursor-following snowflakes
      for (let i = cursorFlakes.length - 1; i >= 0; i--) {
        const cf = cursorFlakes[i];
        cf.x += cf.vx;
        cf.y += cf.vy;
        cf.rotation += cf.rotSpeed;
        cf.alpha -= cf.decay;

        if (cf.alpha <= 0) {
          cursorFlakes.splice(i, 1);
          continue;
        }

        const color = cf.isGold ? '#F3E5AB' : '#FFFFFF';
        drawSnowflakeStar(cf.x, cf.y, cf.size, cf.rotation, color, cf.alpha);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    if (isDesktopPointer) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }
    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      if (isDesktopPointer) {
        window.removeEventListener('mousemove', handleMouseMove);
      }
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none"
    />
  );
}
