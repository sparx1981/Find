import { useEffect, useRef } from 'react';
import { Application, Container, Graphics } from 'pixi.js';
import { Viewport } from 'pixi-viewport';
import { style } from '../engine/style';

export const TAP_MAX_DISTANCE = 8; // px
export const TAP_MAX_DURATION = 250; // ms
export const MAX_ZOOM_MULTIPLIER = 9; // relative to fit-to-screen

export interface GameCanvasProps {
  worldWidth?: number;
  worldHeight?: number;
  /** Called only for genuine taps (never for pans), in world coordinates. */
  onTap?: (worldX: number, worldY: number, screenX: number, screenY: number, scale: number) => void;
  /** Called once the world container is ready so a level can add its layers. */
  /** Returns an optional cleanup function. */
  onReady?: (world: Container, viewport: Viewport, app: Application) => void | (() => void) | Promise<void | (() => void)>;
}

/** Placeholder world so pan/zoom can be tested before Level 1 exists. */
function drawTestWorld(world: Container, w: number, h: number) {
  const g = new Graphics();
  g.rect(0, 0, w, h).fill(0xe7e5e4);
  for (let x = 0; x <= w; x += 128) g.moveTo(x, 0).lineTo(x, h);
  for (let y = 0; y <= h; y += 128) g.moveTo(0, y).lineTo(w, y);
  g.stroke({ width: 2, color: 0xa8a29e });
  const colors = [0xef4444, 0xf59e0b, 0x22c55e, 0x38bdf8, 0xa78bfa, 0xf472b6];
  let s = 7;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let i = 0; i < 400; i++) {
    g.circle(rnd() * w, rnd() * h, 14 + rnd() * 40).fill(colors[i % colors.length]);
  }
  world.addChild(g);
}

export default function GameCanvas({ worldWidth = 4096, worldHeight = 2732, onTap, onReady }: GameCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef(onTap);
  const readyRef = useRef(onReady);
  tapRef.current = onTap;
  readyRef.current = onReady;

  useEffect(() => {
    const host = hostRef.current!;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const app = new Application();
      await app.init({
        resizeTo: host,
        background: 0x1c1917,
        antialias: true,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
      });
      if (disposed) { app.destroy(true, { children: true }); return; }
      host.appendChild(app.canvas);
      app.canvas.style.touchAction = 'none';

      const viewport = new Viewport({
        screenWidth: host.clientWidth,
        screenHeight: host.clientHeight,
        worldWidth,
        worldHeight,
        events: app.renderer.events,
        passiveWheel: false,
      });
      app.stage.addChild(viewport);

      viewport
        .drag({ clampWheel: true })
        .pinch()
        .wheel({ smooth: 4 })
        .decelerate({ friction: 0.93 });

      // When zoomed in, allow panning past the top/left edges so the corner can clear the FIND panel.
      let clampMargin = -1;
      const applyClamp = (force = false) => {
        const m = viewport.scaled > 0.4 ? style.panMargin : 0;
        if (!force && m === clampMargin) return;
        clampMargin = m;
        if (m === 0) viewport.clamp({ direction: 'all', underflow: 'center' });
        else viewport.clamp({ left: -m, top: -m, right: worldWidth, bottom: worldHeight, underflow: 'center' });
      };
      viewport.on('zoomed', () => applyClamp());
      app.ticker.add(() => applyClamp()); // setZoom() emits no event, so re-check the margin every frame (cheap compare)
      const applyFit = (reset: boolean) => {
        viewport.resize(host.clientWidth, host.clientHeight, worldWidth, worldHeight);
        const fit = Math.min(host.clientWidth / worldWidth, host.clientHeight / worldHeight);
        viewport.clampZoom({ minScale: fit, maxScale: Math.max(1.15, fit * MAX_ZOOM_MULTIPLIER) });
        applyClamp(true);
        if (reset) {
          viewport.setZoom(fit, true);
          viewport.moveCenter(worldWidth / 2, worldHeight / 2);
        }
      };
      applyFit(true);

      const world = new Container();
      viewport.addChild(world);
      let readyCleanup: void | (() => void);
      if (readyRef.current) {
        const res = readyRef.current(world, viewport, app);
        if (res instanceof Promise) void res.then((c) => { if (disposed) { if (typeof c === 'function') c(); } else readyCleanup = c; });
        else readyCleanup = res;
      } else drawTestWorld(world, worldWidth, worldHeight);

      // --- Tap vs. drag filtering (< 8px travel AND < 250ms) ---
      const down = new Map<number, { x: number; y: number; t: number }>();
      let multiTouch = false;
      const canvas = app.canvas;
      const onDown = (e: PointerEvent) => {
        down.set(e.pointerId, { x: e.clientX, y: e.clientY, t: performance.now() });
        if (down.size > 1) multiTouch = true;
      };
      const onUp = (e: PointerEvent) => {
        const d = down.get(e.pointerId);
        down.delete(e.pointerId);
        if (!d) return;
        const wasMulti = multiTouch;
        if (down.size === 0) multiTouch = false;
        if (wasMulti) return;
        const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
        if (dist < TAP_MAX_DISTANCE && performance.now() - d.t < TAP_MAX_DURATION) {
          const rect = canvas.getBoundingClientRect();
          const p = viewport.toWorld(e.clientX - rect.left, e.clientY - rect.top);
          tapRef.current?.(p.x, p.y, e.clientX - rect.left, e.clientY - rect.top, viewport.scaled);
        }
      };
      const onCancel = (e: PointerEvent) => { down.delete(e.pointerId); if (down.size === 0) multiTouch = false; };
      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onCancel);

      // --- Double-tap / double-click: toggle zoom around the point ---
      let lastTap = { t: 0, x: 0, y: 0 };
      const onDouble = (e: PointerEvent) => {
        if (e.pointerType === 'mouse') return; // desktop uses the wheel
        const now = performance.now();
        const near = Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 30;
        if (now - lastTap.t < 300 && near) {
          const rect = canvas.getBoundingClientRect();
          const p = viewport.toWorld(e.clientX - rect.left, e.clientY - rect.top);
          const fit = Math.min(host.clientWidth / worldWidth, host.clientHeight / worldHeight);
          const zoomedIn = viewport.scaled > fit * 1.5;
          viewport.animate({
            time: 300,
            scale: zoomedIn ? fit : fit * 4,
            position: zoomedIn ? { x: worldWidth / 2, y: worldHeight / 2 } : p,
            ease: 'easeInOutSine',
          });
          lastTap = { t: 0, x: 0, y: 0 };
        } else {
          lastTap = { t: now, x: e.clientX, y: e.clientY };
        }
      };
      canvas.addEventListener('pointerup', onDouble);

      // --- Keyboard pan (WASD / arrows) ---
      const keys = new Set<string>();
      const keyMap: Record<string, string> = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' };
      const onKeyDown = (e: KeyboardEvent) => { const k = keyMap[e.key.toLowerCase()]; if (k && !document.querySelector('dialog[open]')) { keys.add(k); e.preventDefault(); } };
      const onKeyUp = (e: KeyboardEvent) => { const k = keyMap[e.key.toLowerCase()]; if (k) keys.delete(k); };
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      app.ticker.add((t) => {
        if (!keys.size) return;
        const step = (900 * t.deltaMS) / 1000 / viewport.scaled;
        const dx = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0);
        const dy = (keys.has('d') ? 1 : 0) - (keys.has('u') ? 1 : 0);
        viewport.moveCenter(viewport.center.x + dx * step, viewport.center.y + dy * step);
      });

      // --- Responsive: keep the camera sane on rotate/resize ---
      let lastW = host.clientWidth;
      let lastH = host.clientHeight;
      const ro = new ResizeObserver(() => {
        const w = host.clientWidth, h = host.clientHeight;
        if (!w || !h || (w === lastW && h === lastH)) return;
        const c = viewport.center.clone();
        const wasFit = viewport.scaled <= Math.min(lastW / worldWidth, lastH / worldHeight) * 1.01;
        lastW = w; lastH = h;
        applyFit(wasFit);
        if (!wasFit) viewport.moveCenter(c.x, c.y);
      });
      ro.observe(host);

      // Expose for tests / debugging.
      (window as unknown as { __viewport?: Viewport }).__viewport = viewport;

      cleanup = () => {
        if (typeof readyCleanup === 'function') readyCleanup();
        ro.disconnect();
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        canvas.removeEventListener('pointerdown', onDown);
        canvas.removeEventListener('pointerup', onUp);
        canvas.removeEventListener('pointerup', onDouble);
        canvas.removeEventListener('pointercancel', onCancel);
        app.destroy(true, { children: true });
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, [worldWidth, worldHeight]);

  return <div ref={hostRef} className="absolute inset-0 touch-none select-none" />;
}
