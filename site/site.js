const $ = selector => document.querySelector(selector);
const INK = '#fff';

function fit(canvas, cssW, cssH) {
  const k = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssW * k);
  canvas.height = Math.round(cssH * k);
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  return { ctx: canvas.getContext('2d'), k, w: canvas.width, h: canvas.height };
}

function drawMoth() {
  const narrow = innerWidth < 1100;
  const root = document.documentElement.style;
  const title = $('h1');
  const s = narrow ? 0.25 : 0.34;
  const cssW = Math.round(2 * (112 * s + 4));
  const cssH = Math.round(150 * s);
  root.setProperty('--mw', cssW + 'px');
  root.setProperty('--mh', cssH + 'px');
  root.setProperty('--apex', title.offsetTop + title.offsetHeight * 0.57 + 'px');
  const { ctx, k, w, h } = fit($('#moth'), cssW, cssH);
  const ox = w / 2;
  const oy = 64 * s * k;
  const gap = 3 * k;
  const u = s * k;
  const wing = dir => {
    const X = x => ox + dir * (gap + x * u);
    const Y = y => oy + y * u;
    const fore = new Path2D();
    fore.moveTo(X(0), Y(-18));
    fore.quadraticCurveTo(X(54), Y(-50), X(104), Y(-48));
    fore.quadraticCurveTo(X(102), Y(-20), X(56), Y(16));
    fore.lineTo(X(0), Y(6));
    fore.closePath();
    const hind = new Path2D();
    hind.moveTo(X(0), Y(9));
    hind.lineTo(X(56), Y(20));
    hind.quadraticCurveTo(X(70), Y(62), X(38), Y(80));
    hind.quadraticCurveTo(X(16), Y(78), X(0), Y(50));
    hind.closePath();
    const feeler = new Path2D();
    feeler.moveTo(X(0), Y(-26));
    feeler.quadraticCurveTo(X(10), Y(-46), X(28), Y(-58));
    return { fore, hind, feeler, spot: [X(38), Y(48)] };
  };
  const pitch = Math.max(2, Math.round((narrow ? 2.5 : 3) * k));
  const thick = Math.max(1, Math.round(1.5 * k));
  const ring = Math.round(8 * u);
  ctx.fillStyle = ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(1, Math.round(0.8 * k));

  const left = wing(-1);
  [left.fore, left.hind].forEach(shape => {
    ctx.save();
    ctx.clip(shape);
    for (let y = 0; y < h; y += pitch) ctx.fillRect(0, y, ox, thick);
    ctx.restore();
    ctx.stroke(shape);
  });
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(left.spot[0], left.spot[1], ring, 0, 7);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(left.spot[0], left.spot[1], ring, 0, 7);
  ctx.stroke();
  ctx.stroke(left.feeler);

  const right = wing(1);
  ctx.stroke(right.fore);
  ctx.stroke(right.hind);
  ctx.stroke(right.feeler);
  ctx.beginPath();
  ctx.arc(right.spot[0], right.spot[1], ring, 0, 7);
  ctx.stroke();
}

document.querySelectorAll('button[data-copy]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(button.dataset.copy);
    button.textContent = 'copied';
    setTimeout(() => (button.textContent = 'copy'), 1200);
  });
});

let resizing;
addEventListener('resize', () => {
  clearTimeout(resizing);
  resizing = setTimeout(drawMoth, 120);
});
document.fonts.ready.then(drawMoth);
