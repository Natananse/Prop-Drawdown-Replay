const particles = 110;
const mobileParticles = 45;
const cursorRadius = 300;
const turn = Math.PI * 2;

function softDot(context: CanvasRenderingContext2D, color: string) {
  const paint = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  paint.addColorStop(0, color);
  paint.addColorStop(0.42, color);
  paint.addColorStop(1, "transparent");
  return paint;
}

export function createParticleField(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
) {
  const palette = getComputedStyle(canvas);
  const light = softDot(
    context,
    palette.getPropertyValue("--mote-light").trim(),
  );
  const accent = softDot(
    context,
    palette.getPropertyValue("--mote-accent").trim(),
  );
  const glow = context.createRadialGradient(0, 0, 0, 0, 0, cursorRadius);
  glow.addColorStop(0, palette.getPropertyValue("--mote-accent").trim());
  glow.addColorStop(1, "transparent");
  const motes = Array.from({ length: particles }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    radius: 0.6 + Math.random() * 1,
    alpha: 0.22 + Math.random() * 0.46,
    speed: 5 + Math.random() * 12,
    phase: Math.random() * turn,
    paint: i % 5 === 0 ? light : accent,
  }));
  let width = 0,
    height = 0,
    scale = 1,
    count = particles,
    seconds = 0;
  let x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    lit = false,
    intensity = 0;

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    // Subpixel atmosphere needs a much smaller backing store than a full-DPR photo.
    scale = Math.min(
      window.devicePixelRatio || 1,
      1.5,
      1600 / Math.max(1, width),
    );
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    count = window.matchMedia("(width < 768px)").matches
      ? mobileParticles
      : particles;
  }

  function draw(delta: number) {
    seconds += delta;
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    const follow = 1 - Math.exp(-delta * 5);
    x += (targetX - x) * follow;
    y += (targetY - y) * follow;
    intensity += ((lit ? 0.085 : 0) - intensity) * follow;
    if (intensity > 0.001) {
      context.setTransform(scale, 0, 0, scale, x * scale, y * scale);
      context.fillStyle = glow;
      context.globalAlpha = intensity;
      context.fillRect(
        -cursorRadius,
        -cursorRadius,
        2 * cursorRadius,
        2 * cursorRadius,
      );
    }
    const span = height + 4;
    for (let i = 0; i < count; i++) {
      const mote = motes[i];
      const px = mote.x * width + 5 * Math.sin(seconds * 0.23 + mote.phase);
      const py = span - ((mote.y * span + seconds * mote.speed) % span) - 2;
      const radius = mote.radius * scale;
      context.setTransform(radius, 0, 0, radius, px * scale, py * scale);
      context.fillStyle = mote.paint;
      context.globalAlpha = mote.alpha;
      context.fillRect(-1, -1, 2, 2);
    }
  }

  return {
    resize,
    draw,
    point(px: number, py: number) {
      if (!lit && intensity < 0.001) {
        x = px;
        y = py;
      }
      targetX = px;
      targetY = py;
      lit = true;
    },
    leave() {
      lit = false;
    },
  };
}
