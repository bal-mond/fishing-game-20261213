// fishart.js — painting fish. Every species is drawn from its colors,
// proportions and pattern in species.js: body, tail, fins, eye and markings,
// so a Moon Koi never looks like a Kelp Pike. No image assets anywhere.

export function drawFish(ctx, species, x, y, length, angle = 0, flip = false, glow = 0) {
  const h = length * species.shape;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);

  if (glow > 0 || species.pattern === 'glow') {
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, length * 0.75);
    g.addColorStop(0, 'rgba(255,214,120,0.5)');
    g.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, length * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tail fin, forked, behind the body.
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-length * 0.42, 0);
  ctx.lineTo(-length * 0.68, -h * 0.62);
  ctx.quadraticCurveTo(-length * 0.56, 0, -length * 0.68, h * 0.62);
  ctx.closePath();
  ctx.fill();

  // Dorsal fin.
  ctx.beginPath();
  ctx.moveTo(-length * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(length * 0.02, -h * 0.95, length * 0.24, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.28, -length * 0.18, -h * 0.42);
  ctx.fill();

  // Body: a tapered almond, nose at +x.
  const bodyPath = new Path2D();
  bodyPath.moveTo(length * 0.5, 0);
  bodyPath.bezierCurveTo(length * 0.28, -h * 0.62, -length * 0.2, -h * 0.58, -length * 0.46, 0);
  bodyPath.bezierCurveTo(-length * 0.2, h * 0.58, length * 0.28, h * 0.62, length * 0.5, 0);
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, species.body);
  grad.addColorStop(0.55, species.body);
  grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.fill(bodyPath);

  // Markings, clipped to the body.
  ctx.save();
  ctx.clip(bodyPath);
  drawPattern(ctx, species, length, h);
  // Sheen along the flank.
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  ctx.beginPath();
  ctx.ellipse(length * 0.05, -h * 0.22, length * 0.34, h * 0.16, -0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Pectoral fin.
  ctx.fillStyle = species.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(length * 0.16, h * 0.18);
  ctx.quadraticCurveTo(length * 0.02, h * 0.62, -length * 0.12, h * 0.55);
  ctx.quadraticCurveTo(length * 0.02, h * 0.3, length * 0.16, h * 0.18);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Gill curve and eye.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = Math.max(1.5, length * 0.012);
  ctx.beginPath();
  ctx.arc(length * 0.3, 0, h * 0.42, -1.1, 1.1);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(length * 0.36, -h * 0.14, Math.max(2.6, length * 0.036), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14202b';
  ctx.beginPath();
  ctx.arc(length * 0.372, -h * 0.14, Math.max(1.6, length * 0.02), 0, Math.PI * 2);
  ctx.fill();

  // Mouth, slightly open — it just took a hook, after all.
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.arc(length * 0.47, h * 0.06, length * 0.045, 0.4, 2.4);
  ctx.stroke();

  ctx.restore();
}

function drawPattern(ctx, species, length, h) {
  ctx.fillStyle = species.fin;
  if (species.pattern === 'bars') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 5; i++) {
      const x = length * (0.28 - i * 0.16);
      ctx.beginPath();
      ctx.ellipse(x, 0, length * 0.035, h * 0.55, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'stripe') {
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.ellipse(0, -h * 0.05, length * 0.48, h * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (species.pattern === 'spots') {
    ctx.globalAlpha = 0.6;
    const spots = [[0.25, -0.2], [0.05, 0.12], [-0.12, -0.25], [-0.3, 0.05], [0.32, 0.18], [-0.02, -0.32]];
    for (const [fx, fy] of spots) {
      ctx.beginPath();
      ctx.arc(length * fx, h * fy, length * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'glow') {
    // A row of lantern dots down the spine.
    for (let i = 0; i < 7; i++) {
      const x = length * (0.36 - i * 0.13);
      const g = ctx.createRadialGradient(x, -h * 0.18, 1, x, -h * 0.18, length * 0.07);
      g.addColorStop(0, 'rgba(255,236,170,0.95)');
      g.addColorStop(1, 'rgba(255,200,80,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, -h * 0.18, length * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'plates') {
    ctx.globalAlpha = 0.65;
    for (let i = 0; i < 6; i++) {
      const x = length * (0.34 - i * 0.14);
      ctx.beginPath();
      ctx.moveTo(x, -h * 0.34);
      ctx.lineTo(x + length * 0.05, 0);
      ctx.lineTo(x, h * 0.34);
      ctx.lineTo(x - length * 0.05, 0);
      ctx.closePath();
      ctx.fill();
    }
  } else if (species.pattern === 'patches') {
    ctx.globalAlpha = 0.9;
    const patches = [[0.3, -0.18, 0.13], [0.02, 0.16, 0.16], [-0.28, -0.12, 0.12], [0.12, -0.3, 0.09]];
    for (const [fx, fy, fr] of patches) {
      ctx.beginPath();
      ctx.ellipse(length * fx, h * fy, length * fr, h * fr * 1.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.pattern === 'scales') {
    ctx.strokeStyle = species.fin;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(1.2, length * 0.01);
    for (let row = -2; row <= 2; row++) {
      for (let i = 0; i < 7; i++) {
        const x = length * (0.36 - i * 0.12) + (row % 2) * length * 0.05;
        ctx.beginPath();
        ctx.arc(x, h * row * 0.2, length * 0.062, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
}

// A plain silhouette for the ambient fish drifting under the surface.
export function drawSilhouette(ctx, x, y, length, dir, wobble) {
  ctx.save();
  ctx.translate(x, y + Math.sin(wobble) * 3);
  ctx.scale(dir, 1);
  ctx.fillStyle = 'rgba(10,38,54,0.42)';
  ctx.beginPath();
  ctx.moveTo(length * 0.5, 0);
  ctx.quadraticCurveTo(0, -length * 0.24, -length * 0.42, 0);
  ctx.quadraticCurveTo(0, length * 0.24, length * 0.5, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-length * 0.4, 0);
  ctx.lineTo(-length * 0.66, -length * 0.24 + Math.sin(wobble * 2) * 3);
  ctx.lineTo(-length * 0.66, length * 0.24 - Math.sin(wobble * 2) * 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
