import { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  tw: number;
  ph: number;
}
interface Cloud {
  x: number;
  y: number;
  w: number;
  h: number;
  v: number;
  o: number;
}

/** Night sky: twinkling stars, glowing crescent moon, drifting clouds, gentle pointer parallax */
export default function SkyCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let stars: Star[] = [];
    let clouds: Cloud[] = [];
    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: Math.floor((w * h) / 3500) }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.4 + 0.3,
        tw: Math.random() * 0.9 + 0.4,
        ph: Math.random() * Math.PI * 2,
      }));
      clouds = Array.from({ length: 7 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h * 0.75,
        w: 180 + Math.random() * 320,
        h: 40 + Math.random() * 70,
        v: 0.06 + Math.random() * 0.14,
        o: 0.04 + Math.random() * 0.07,
      }));
    };

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = (e.clientX - rect.left) / rect.width;
      pointer.ty = (e.clientY - rect.top) / rect.height;
    };

    const draw = (t: number) => {
      pointer.x += (pointer.tx - pointer.x) * 0.03;
      pointer.y += (pointer.ty - pointer.y) * 0.03;
      const px = (pointer.x - 0.5) * 18;
      const py = (pointer.y - 0.5) * 12;

      // sky gradient
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#070b1d');
      g.addColorStop(0.45, '#101a3f');
      g.addColorStop(0.8, '#223e86');
      g.addColorStop(1, '#31498f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // stars
      for (const s of stars) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(t * 0.0006 * s.tw + s.ph));
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fdf6e3';
        ctx.beginPath();
        ctx.arc(s.x + px * s.r * 0.4, s.y + py * s.r * 0.4, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // moon glow
      const mx = w * 0.22 + px * 0.6;
      const my = h * 0.3 + py * 0.6;
      const mr = Math.min(w, h) * 0.11;
      const glow = ctx.createRadialGradient(mx, my, mr * 0.2, mx, my, mr * 3.4);
      glow.addColorStop(0, 'rgba(232,201,122,0.28)');
      glow.addColorStop(1, 'rgba(232,201,122,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(mx - mr * 3.5, my - mr * 3.5, mr * 7, mr * 7);

      // crescent
      ctx.fillStyle = '#f4e3b8';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0d1533';
      ctx.beginPath();
      ctx.arc(mx + mr * 0.42, my - mr * 0.14, mr * 0.9, 0, Math.PI * 2);
      ctx.fill();

      // clouds
      for (const c of clouds) {
        c.x -= c.v;
        if (c.x + c.w < 0) c.x = w + c.w;
        const cg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.w / 2);
        cg.addColorStop(0, `rgba(190,205,240,${c.o})`);
        cg.addColorStop(1, 'rgba(190,205,240,0)');
        ctx.save();
        ctx.translate(c.x + px * 0.3, c.y + py * 0.3);
        ctx.scale(1, c.h / c.w);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(0, 0, c.w / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    raf = requestAnimationFrame(draw);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointer);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
