/* FrameSAP.id — Filter wajah (25 filter buatan sendiri, gambar lewat canvas) */
(function(FS){
'use strict';
const { $, $$ } = FS;
const TAU = Math.PI * 2, INK = '#1d1a2f';

/* ============ primitif gambar (satuan: 1 = lebar wajah) ============ */
function ell(c, x, y, rx, ry, fill, stroke, lw, rot = 0){
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || .012; c.strokeStyle = stroke; c.stroke(); }
}
function poly(c, pts, fill, stroke, lw){
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || .012; c.lineJoin = 'round'; c.strokeStyle = stroke; c.stroke(); }
}
function starPath(c, x, y, R, r, n = 5, rot = -Math.PI / 2){
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, d = i % 2 ? r : R; i ? c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d) : c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); }
  c.closePath();
}
function star(c, x, y, R, fill, stroke, lw, rot){ starPath(c, x, y, R, R * .45, 5, rot); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || .01; c.lineJoin = 'round'; c.strokeStyle = stroke; c.stroke(); } }
function sparkle(c, x, y, R, fill){ starPath(c, x, y, R, R * .2, 4, 0); c.fillStyle = fill; c.fill(); }
function heart(c, x, y, s, fill, stroke, lw){
  c.beginPath(); c.moveTo(x, y + s * .9);
  c.bezierCurveTo(x - s * 1.4, y + s * .1, x - s * .7, y - s * .95, x, y - s * .35);
  c.bezierCurveTo(x + s * .7, y - s * .95, x + s * 1.4, y + s * .1, x, y + s * .9); c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = lw || .01; c.lineJoin = 'round'; c.strokeStyle = stroke; c.stroke(); }
}
function flower(c, x, y, r, petal, mid, n = 5, rot = 0){
  for (let i = 0; i < n; i++) { const a = rot + i * TAU / n; ell(c, x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62, r * .5, r * .36, petal, INK, .006, a); }
  ell(c, x, y, r * .36, r * .36, mid, INK, .006);
}
function line(c, pts, col, lw){ c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
function rrect(c, x, y, w, h, r){ c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const lerp = (a, b, t) => a + (b - a) * t;

/* ============ 25 filter ============
   c  = canvas 2D, sudah di-translate ke tengah mata, diputar mengikuti kepala,
        dan di-scale sehingga 1 satuan = lebar wajah
   a  = titik penting: L,R (mata), N (hidung), M (mulut), F (dahi atas), C (dagu), CL,CR (pipi), mo (mulut terbuka 0..1)
   t  = detik */
const FILTERS = [
 { id:'kacamata-bulat', name:'Kacamata bulat', ico:'👓', draw(c, a){
   [a.L, a.R].forEach(e => { ell(c, e.x, e.y, .17, .17, 'rgba(255,255,255,.14)', '#c9972b', .026); c.beginPath(); c.arc(e.x, e.y, .12, Math.PI * 1.15, Math.PI * 1.6); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = .014; c.lineCap = 'round'; c.stroke(); });
   line(c, [[a.L.x + .17, a.L.y - .01], [a.R.x - .17, a.R.y - .01]], '#c9972b', .024);
   line(c, [[a.L.x - .17, a.L.y], [a.L.x - .3, a.L.y + .03]], '#c9972b', .02); line(c, [[a.R.x + .17, a.R.y], [a.R.x + .3, a.R.y + .03]], '#c9972b', .02);
 }},
 { id:'kacamata-hitam', name:'Kacamata hitam', ico:'🕶️', draw(c, a){
   [a.L, a.R].forEach(e => { const g = c.createLinearGradient(0, e.y - .12, 0, e.y + .14); g.addColorStop(0, '#2b2740'); g.addColorStop(1, '#0c0b16'); rrect(c, e.x - .21, e.y - .12, .42, .25, .09); c.fillStyle = g; c.fill(); c.lineWidth = .014; c.strokeStyle = INK; c.stroke();
     line(c, [[e.x - .13, e.y - .06], [e.x - .02, e.y - .08]], 'rgba(255,255,255,.55)', .016); });
   line(c, [[a.L.x + .21, a.L.y - .06], [a.R.x - .21, a.R.y - .06]], INK, .03);
   line(c, [[a.L.x - .21, a.L.y - .06], [a.L.x - .34, a.L.y - .03]], INK, .025); line(c, [[a.R.x + .21, a.R.y - .06], [a.R.x + .34, a.R.y - .03]], INK, .025);
 }},
 { id:'telinga-kucing', name:'Telinga kucing', ico:'🐱', draw(c, a){
   [-1, 1].forEach(s => { poly(c, [[s * .44, a.F.y + .2], [s * .38, a.F.y - .28], [s * .09, a.F.y + .04]], '#3b3650', INK, .014); poly(c, [[s * .38, a.F.y + .1], [s * .35, a.F.y - .16], [s * .17, a.F.y + .03]], '#ff9ec0'); });
   poly(c, [[-.045, a.N.y - .02], [.045, a.N.y - .02], [0, a.N.y + .035]], '#ff7fae', INK, .008);
   [-1, 1].forEach(s => [-.03, .02, .07].forEach(dy => line(c, [[s * .16, a.N.y + .04 + dy * .4], [s * .46, a.N.y + dy * 1.6 - .02]], 'rgba(255,255,255,.95)', .008)));
 }},
 { id:'telinga-anjing', name:'Anjing lucu', ico:'🐶', draw(c, a, t){
   [-1, 1].forEach(s => { ell(c, s * .5, a.F.y + .22, .13, .3, '#a8693a', INK, .014, s * .22); ell(c, s * .5, a.F.y + .24, .07, .2, '#7a4524', null, 0, s * .22); });
   ell(c, 0, a.N.y + .005, .075, .055, '#1d1a2f'); ell(c, -.02, a.N.y - .015, .02, .012, 'rgba(255,255,255,.7)');
   if (a.mo > .25) { const l = .05 + a.mo * .22 + Math.sin(t * 9) * .012; c.beginPath(); c.ellipse(0, a.M.y + .03 + l * .4, .075, l, 0, 0, TAU); c.fillStyle = '#ff6f9a'; c.fill(); c.lineWidth = .01; c.strokeStyle = INK; c.stroke(); line(c, [[0, a.M.y + .06], [0, a.M.y + .03 + l * .9]], '#d94a78', .008); }
 }},
 { id:'mahkota-bunga', name:'Mahkota bunga', ico:'🌸', draw(c, a){
   const cols = ['#ff8fb8', '#fff3a6', '#c8a8ff', '#ffffff', '#ffb27a'];
   for (let i = 0; i < 11; i++) { const u = i / 10, ang = Math.PI * (1.08 + u * .84), x = Math.cos(ang) * .58, y = a.F.y + .32 + Math.sin(ang) * .34;
     ell(c, x + .03, y + .045, .05, .025, '#58b368', INK, .005, .6);
     flower(c, x, y, i % 3 === 0 ? .1 : .075, cols[i % 5], i % 2 ? '#ffc93c' : '#ff6b9a', 5, i); }
 }},
 { id:'mahkota-emas', name:'Mahkota emas', ico:'👑', draw(c, a, t){
   const y = a.F.y + .06, g = c.createLinearGradient(0, y - .35, 0, y); g.addColorStop(0, '#ffe27a'); g.addColorStop(1, '#e0a521');
   poly(c, [[-.3, y], [-.34, y - .32], [-.17, y - .17], [0, y - .4], [.17, y - .17], [.34, y - .32], [.3, y]], g, INK, .016);
   rrect(c, -.31, y - .05, .62, .07, .02); c.fillStyle = '#e0a521'; c.fill(); c.lineWidth = .012; c.strokeStyle = INK; c.stroke();
   [[-.34, y - .32, '#ff5d8f'], [0, y - .4, '#5cc8ff'], [.34, y - .32, '#ff5d8f']].forEach(p => ell(c, p[0], p[1], .035, .035, p[2], INK, .008));
   sparkle(c, .22 + Math.sin(t * 3) * .03, y - .28, .05 + Math.sin(t * 5) * .015, '#fff');
 }},
 { id:'kumis', name:'Kumis', ico:'🥸', draw(c, a){
   const y = lerp(a.N.y, a.M.y, .55);
   [-1, 1].forEach(s => { c.beginPath(); c.moveTo(0, y - .005); c.bezierCurveTo(s * .08, y - .07, s * .22, y - .03, s * .3, y - .1); c.bezierCurveTo(s * .36, y - .04, s * .28, y + .08, s * .14, y + .06); c.bezierCurveTo(s * .08, y + .05, s * .03, y + .04, 0, y + .035); c.closePath(); c.fillStyle = '#2a1d17'; c.fill(); });
 }},
 { id:'blush', name:'Pipi merona', ico:'😊', draw(c, a, t){
   [-1, 1].forEach(s => { const x = s * .3, y = lerp(a.L.y, a.M.y, .62), g = c.createRadialGradient(x, y, 0, x, y, .19); g.addColorStop(0, 'rgba(255,92,140,.65)'); g.addColorStop(1, 'rgba(255,92,140,0)'); ell(c, x, y, .19, .13, g);
     [0, 1, 2].forEach(k => line(c, [[x - .06 + k * .05, y + .02], [x - .03 + k * .05, y - .03]], 'rgba(255,255,255,.7)', .008)); });
   [[-.42, -.2], [.4, -.26], [.46, .1], [-.46, .06]].forEach((p, i) => sparkle(c, p[0], p[1], .035 + Math.abs(Math.sin(t * 3 + i)) * .03, '#fff'));
   ell(c, 0, a.N.y, .035, .025, 'rgba(255,110,150,.6)');
 }},
 { id:'topi-pesta', name:'Topi pesta', ico:'🥳', draw(c, a, t){
   c.save(); c.translate(.12, a.F.y + .03); c.rotate(.2);
   poly(c, [[-.22, 0], [.22, 0], [0, -.62]], '#ff5d8f', INK, .016);
   c.save(); c.clip(); [[-.1, -.1], [.1, -.22], [-.06, -.36], [.06, -.5]].forEach((p, i) => { ell(c, p[0], p[1], .035, .035, i % 2 ? '#ffe56b' : '#7ad7ff'); }); c.restore();
   for (let i = 0; i < 8; i++) line(c, [[0, -.62], [Math.cos(i * .8 + t * 2) * .09, -.62 + Math.sin(i * .8 + t * 2) * .09]], '#ffe56b', .014);
   ell(c, 0, -.62, .04, .04, '#ffe56b', INK, .008); c.restore();
   line(c, [[-.11, a.F.y + .04], [-.36, a.C.y - .08]], 'rgba(29,26,47,.5)', .006);
 }},
 { id:'bando-bintang', name:'Bando bintang', ico:'⭐', draw(c, a, t){
   c.beginPath(); c.arc(0, a.F.y + .52, .62, Math.PI * 1.17, Math.PI * 1.83); c.strokeStyle = '#d6d2e8'; c.lineWidth = .03; c.lineCap = 'round'; c.stroke();
   [-1, 1].forEach((s, i) => { const x0 = s * .17, y0 = a.F.y - .06, sw = Math.sin(t * 3 + i * 2) * .04; line(c, [[x0, y0], [x0 + s * .06 + sw, y0 - .14], [x0 + s * .02 + sw * 1.5, y0 - .27]], '#d6d2e8', .012); star(c, x0 + s * .02 + sw * 1.6, y0 - .32, .085, '#ffd23c', INK, .01, sw * 4); });
 }},
 { id:'kuping-kelinci', name:'Kuping kelinci', ico:'🐰', draw(c, a, t){
   [-1, 1].forEach((s, i) => { c.save(); c.translate(s * .2, a.F.y + .08); c.rotate(s * .16 + Math.sin(t * 2 + i) * .05); ell(c, 0, -.3, .11, .33, '#fff', INK, .014); ell(c, 0, -.28, .06, .26, '#ffb6cf'); c.restore(); });
   ell(c, 0, a.N.y + .005, .03, .022, '#ff8fb0', INK, .006);
 }},
 { id:'badut', name:'Badut', ico:'🤡', draw(c, a){
   ell(c, 0, a.N.y + .005, .075, .075, '#ff2f4f', INK, .01); ell(c, -.025, a.N.y - .02, .02, .02, 'rgba(255,255,255,.7)');
   [-1, 1].forEach(s => { ell(c, s * .3, a.L.y + .17, .065, .065, 'rgba(255,47,79,.8)'); c.beginPath(); c.arc(s * .22, a.L.y - .15, .17, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = '#3b6bff'; c.lineWidth = .04; c.lineCap = 'round'; c.stroke(); star(c, s * .22, a.L.y + .13, .05, '#ffe24a', INK, .006); });
   c.beginPath(); c.arc(0, a.M.y - .06, .2, .2, Math.PI - .2); c.strokeStyle = '#ff2f4f'; c.lineWidth = .035; c.lineCap = 'round'; c.stroke();
 }},
 { id:'kacamata-hati', name:'Kacamata hati', ico:'😍', draw(c, a, t){
   const p = 1 + Math.sin(t * 5) * .03;
   [a.L, a.R].forEach(e => { heart(c, e.x, e.y - .01, .17 * p, 'rgba(255,70,130,.55)', '#d41f66', .02); c.save(); c.translate(e.x - .08, e.y - .09); ell(c, 0, 0, .03, .017, 'rgba(255,255,255,.8)', null, 0, -.7); c.restore(); });
   line(c, [[a.L.x + .17, a.L.y - .06], [a.R.x - .17, a.R.y - .06]], '#d41f66', .02);
   line(c, [[a.L.x - .21, a.L.y - .02], [a.L.x - .32, a.L.y + .01]], '#d41f66', .018); line(c, [[a.R.x + .21, a.R.y - .02], [a.R.x + .32, a.R.y + .01]], '#d41f66', .018);
 }},
 { id:'halo', name:'Halo malaikat', ico:'😇', draw(c, a, t){
   const y = a.F.y - .1 + Math.sin(t * 2.4) * .02; c.save(); c.shadowColor = 'rgba(255,230,120,.9)'; c.shadowBlur = .09 * c.getTransform().a;
   ell(c, 0, y, .3, .08, null, '#ffd84a', .045); ell(c, 0, y, .3, .08, null, '#fff3a0', .014); c.restore();
   [[-.36, y - .1], [.36, y - .05], [.1, y - .17]].forEach((p, i) => sparkle(c, p[0], p[1], .03 + Math.abs(Math.sin(t * 4 + i * 2)) * .035, '#fff6b0'));
 }},
 { id:'tanduk-setan', name:'Tanduk setan', ico:'😈', draw(c, a){
   [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * .14, a.F.y + .14); c.bezierCurveTo(s * .3, a.F.y + .06, s * .26, a.F.y - .14, s * .4, a.F.y - .3); c.bezierCurveTo(s * .46, a.F.y - .1, s * .5, a.F.y + .08, s * .36, a.F.y + .2); c.closePath(); c.fillStyle = '#e4202f'; c.fill(); c.lineWidth = .014; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); line(c, [[s * .24, a.F.y + .08], [s * .33, a.F.y - .1]], 'rgba(255,255,255,.35)', .012); });
 }},
 { id:'topi-koboi', name:'Topi koboi', ico:'🤠', draw(c, a){
   const y = a.F.y + .06;
   c.beginPath(); c.moveTo(-.3, y - .02); c.bezierCurveTo(-.32, y - .38, -.12, y - .42, -.08, y - .3); c.quadraticCurveTo(0, y - .24, .08, y - .3); c.bezierCurveTo(.12, y - .42, .32, y - .38, .3, y - .02); c.closePath(); c.fillStyle = '#9a5d2f'; c.fill(); c.lineWidth = .016; c.strokeStyle = INK; c.stroke();
   rrect(c, -.3, y - .12, .6, .07, .02); c.fillStyle = '#3d2412'; c.fill();
   c.beginPath(); c.moveTo(-.7, y - .08); c.quadraticCurveTo(-.5, y + .1, 0, y + .06); c.quadraticCurveTo(.5, y + .1, .7, y - .08); c.quadraticCurveTo(.58, y - .0, .3, y - .03); c.lineTo(-.3, y - .03); c.quadraticCurveTo(-.58, y - .0, -.7, y - .08); c.closePath(); c.fillStyle = '#b8743c'; c.fill(); c.stroke();
   star(c, 0, y - .085, .04, '#ffd23c', INK, .005);
 }},
 { id:'pelangi', name:'Pelangi', ico:'🌈', draw(c, a, t){
   const cols = ['#ff4d4d', '#ff9d3d', '#ffe24a', '#58d36f', '#4aa8ff', '#9a6bff'], cy = a.F.y + .2;
   cols.forEach((col, i) => { c.beginPath(); c.arc(0, cy, .66 - i * .045, Math.PI * 1.07, Math.PI * 1.93); c.strokeStyle = col; c.lineWidth = .05; c.lineCap = 'butt'; c.stroke(); });
   [-1, 1].forEach(s => { const x = s * .6, y = cy - .06; [[0, 0, .085], [s * .08, .02, .07], [s * -.07, .03, .06]].forEach(p => ell(c, x + p[0], y + p[1], p[2], p[2] * .8, '#fff')); });
   sparkle(c, .1 + Math.sin(t * 3) * .05, cy - .62, .05, '#fff');
 }},
 { id:'mata-kartun', name:'Mata kartun', ico:'👀', draw(c, a, t){
   [a.L, a.R].forEach((e, i) => { ell(c, e.x, e.y, .155, .155, '#fff', INK, .018); const px = Math.sin(t * 2.3 + i) * .05, py = Math.cos(t * 1.7 + i) * .045; ell(c, e.x + px, e.y + py, .07, .07, INK); ell(c, e.x + px - .02, e.y + py - .025, .02, .02, '#fff'); });
 }},
 { id:'topi-santa', name:'Topi Santa', ico:'🎅', draw(c, a, t){
   const y = a.F.y + .1; c.beginPath(); c.moveTo(-.34, y); c.bezierCurveTo(-.34, y - .36, -.04, y - .5, .24, y - .34); c.quadraticCurveTo(.44, y - .26, .44, y - .08); c.lineTo(.34, y); c.closePath(); c.fillStyle = '#e12b38'; c.fill(); c.lineWidth = .016; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
   ell(c, .44, y - .06 + Math.sin(t * 3) * .01, .075, .075, '#fff', INK, .01);
   rrect(c, -.38, y - .06, .76, .12, .06); c.fillStyle = '#fff'; c.fill(); c.stroke();
 }},
 { id:'bajak-laut', name:'Bajak laut', ico:'🏴‍☠️', draw(c, a){
   const y = a.F.y + .1;
   c.beginPath(); c.moveTo(-.38, y + .03); c.quadraticCurveTo(0, y - .26, .38, y + .03); c.lineTo(.38, y - .02 + .08); c.quadraticCurveTo(0, y - .14, -.38, y + .11); c.closePath(); c.fillStyle = '#d82b3a'; c.fill(); c.lineWidth = .014; c.strokeStyle = INK; c.stroke();
   [[-.2, y - .02], [0, y - .07], [.2, y - .02]].forEach(p => ell(c, p[0], p[1], .02, .02, '#fff'));
   poly(c, [[.34, y + .06], [.52, y + .2], [.46, y + .26], [.3, y + .12]], '#d82b3a', INK, .01);
   line(c, [[a.R.x + .2, a.R.y - .17], [a.L.x - .17, a.L.y - .3 + .27]], '#2b2740', .02);
   ell(c, a.R.x, a.R.y, .15, .13, '#14122a', '#4a4668', .012, -.2);
   line(c, [[a.L.x - .06, a.L.y + .1], [a.L.x + .06, a.L.y + .24]], '#e4202f', .018); line(c, [[a.L.x - .02, a.L.y + .15], [a.L.x + .0, a.L.y + .21]], '#fff', .008);
 }},
 { id:'bintang-pipi', name:'Bintang pipi', ico:'✨', draw(c, a, t){
   [-1, 1].forEach((s, i) => { const x = s * .27, y = a.L.y + .2; star(c, x, y, .07, '#ffd84a', '#c68c00', .006, t * .6 * s); star(c, x + s * .1, y + .06, .04, '#ff7fb0', null, 0, -t * s); star(c, x - s * .03, y + .1, .03, '#8be0ff', null, 0, t);
     sparkle(c, x + s * .13, y - .08, .03 + Math.abs(Math.sin(t * 4 + i)) * .025, '#fff'); });
   [-.1, 0, .1].forEach(x => ell(c, x, a.L.y - .02, .008, .008, 'rgba(255,255,255,.85)'));
 }},
 { id:'rudolph', name:'Rusa Rudolph', ico:'🦌', draw(c, a, t){
   [-1, 1].forEach(s => { const b = '#8a5a35'; line(c, [[s * .2, a.F.y + .1], [s * .3, a.F.y - .12], [s * .26, a.F.y - .32]], b, .035); line(c, [[s * .3, a.F.y - .12], [s * .46, a.F.y - .2]], b, .028); line(c, [[s * .27, a.F.y - .02], [s * .4, a.F.y + .0]], b, .024); line(c, [[s * .2, a.F.y + .1], [s * .3, a.F.y - .12], [s * .26, a.F.y - .32]], 'rgba(255,255,255,.2)', .01); });
   c.save(); c.shadowColor = 'rgba(255,40,60,.9)'; c.shadowBlur = (.05 + Math.abs(Math.sin(t * 4)) * .08) * c.getTransform().a; ell(c, 0, a.N.y + .005, .08, .08, '#ff2f4f', INK, .01); c.restore(); ell(c, -.025, a.N.y - .02, .022, .022, 'rgba(255,255,255,.75)');
 }},
 { id:'visor-neon', name:'Visor neon', ico:'🤖', draw(c, a, t){
   const y = a.L.y, x0 = a.L.x - .26, x1 = a.R.x + .26, g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#19f0ff'); g.addColorStop(.5, '#b44cff'); g.addColorStop(1, '#ff2fa0');
   c.save(); c.shadowColor = '#7a5cff'; c.shadowBlur = .08 * c.getTransform().a; rrect(c, x0, y - .12, x1 - x0, .24, .1); c.fillStyle = 'rgba(16,10,40,.55)'; c.fill(); c.lineWidth = .02; c.strokeStyle = g; c.stroke(); c.restore();
   c.save(); rrect(c, x0, y - .12, x1 - x0, .24, .1); c.clip(); const sx = x0 + ((t * .5) % 1) * (x1 - x0); const sg = c.createLinearGradient(sx - .1, 0, sx + .1, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.55)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = sg; c.fillRect(sx - .1, y - .12, .2, .24);
   for (let k = -2; k <= 2; k++) line(c, [[x0, y + k * .045], [x1, y + k * .045]], 'rgba(120,230,255,.12)', .004); c.restore();
 }},
 { id:'cinta', name:'Cinta melayang', ico:'💕', draw(c, a, t){
   for (let i = 0; i < 9; i++) { const ph = (t * .42 + i / 9) % 1, side = i % 2 ? 1 : -1, x = side * (.42 + .16 * Math.sin(ph * 9 + i)) + Math.sin(i * 7) * .12, y = lerp(a.C.y, a.F.y - .5, ph), s = (.05 + (i % 3) * .018) * (1 - ph * .3);
     c.globalAlpha = Math.min(1, ph * 6) * (1 - Math.pow(ph, 3)); heart(c, x, y, s, ['#ff4f86', '#ff8fb8', '#ff2f62'][i % 3], '#fff', .006); }
   c.globalAlpha = 1;
 }},
 { id:'salju-kilau', name:'Salju & kilau', ico:'❄️', draw(c, a, t){
   for (let i = 0; i < 26; i++) { const sp = .25 + (i % 5) * .06, x = ((Math.sin(i * 12.9) * .5 + .5) * 1.7 - .85) + Math.sin(t * 1.3 + i) * .04, y = ((t * sp + i * .37) % 1.9) - 1 + a.F.y * .5, r = .012 + (i % 4) * .006;
     ell(c, x, y, r, r, 'rgba(255,255,255,.92)'); }
   [[-.5, -.05], [.52, .02], [-.38, .45], [.4, .5], [0, a.F.y - .12], [.3, a.F.y + .02], [-.32, a.F.y + .02]].forEach((p, i) => sparkle(c, p[0], p[1], .02 + Math.abs(Math.sin(t * 3.4 + i * 1.7)) * .05, i % 2 ? '#fff6b0' : '#cfeaff'));
 }},
];
FS.FACE_FILTERS = FILTERS;

/* ============ geometri wajah dari 478 titik MediaPipe ============ */
const IX = { eL:[33, 133], eR:[263, 362], nose:1, fore:10, chin:152, mL:61, mR:291, lipU:13, lipD:14, cL:234, cR:454 };
function geometry(lm, W, H, map){
  const P = i => { const p = map(lm[i].x, lm[i].y); return { x: p[0], y: p[1] }; };
  const mid = ids => { const a = P(ids[0]), b = P(ids[1]); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  let e1 = mid(IX.eL), e2 = mid(IX.eR); if (e1.x > e2.x) [e1, e2] = [e2, e1];
  const E = { x: (e1.x + e2.x) / 2, y: (e1.y + e2.y) / 2 }, roll = Math.atan2(e2.y - e1.y, e2.x - e1.x);
  const cl = P(IX.cL), cr = P(IX.cR), u = Math.hypot(cr.x - cl.x, cr.y - cl.y) || 1;
  const cs = Math.cos(-roll), sn = Math.sin(-roll);
  const loc = p => { const dx = p.x - E.x, dy = p.y - E.y; return { x: (dx * cs - dy * sn) / u, y: (dx * sn + dy * cs) / u }; };
  const up = P(IX.lipU), lo = P(IX.lipD), mo = Math.min(1, Math.max(0, (Math.hypot(up.x - lo.x, up.y - lo.y) / u - .02) / .16));
  const mouth = loc({ x: (P(IX.mL).x + P(IX.mR).x) / 2, y: (up.y + lo.y) / 2 });
  return { E, roll, u, a: { L: loc(e1), R: loc(e2), N: loc(P(IX.nose)), M: mouth, F: loc(P(IX.fore)), C: loc(P(IX.chin)), CL: loc(cl), CR: loc(cr), mo } };
}
function paintFilter(ctx, f, geo, t){
  if (!f || !f.draw) return;
  ctx.save(); ctx.translate(geo.E.x, geo.E.y); ctx.rotate(geo.roll); ctx.scale(geo.u, geo.u);
  try { f.draw(ctx, geo.a, t); } catch (e) {}
  ctx.restore();
}
FS.paintFaceFilter = paintFilter;

/* wajah kartun untuk thumbnail & uji */
const DEMO = { L:{ x:-.23, y:0 }, R:{ x:.23, y:0 }, N:{ x:0, y:.2 }, M:{ x:0, y:.38 }, F:{ x:0, y:-.5 }, C:{ x:0, y:.63 }, CL:{ x:-.5, y:.12 }, CR:{ x:.5, y:.12 }, mo:.6 };
FS.drawDemoFace = (cv, f, t = .8) => {
  const c = cv.getContext('2d'), w = cv.width, u = w * .44;
  c.clearRect(0, 0, w, cv.height); c.save(); c.translate(w / 2, w * .55); c.scale(u, u);
  ell(c, 0, .12, .5, .62, '#ffd9b8', INK, .02); ell(c, 0, -.38, .5, .2, '#4a3328'); ell(c, 0, .12, .5, .62, null, INK, .02);
  [-1, 1].forEach(s => { ell(c, s * .23, 0, .05, .06, INK); ell(c, s * .23 - .015, -.02, .015, .015, '#fff'); ell(c, s * .3, .2, .07, .05, 'rgba(255,130,150,.35)'); });
  ell(c, 0, .38, .1, .05, '#c4455e', INK, .01); line(c, [[0, .16], [-.025, .23], [.025, .23]], 'rgba(120,70,50,.5)', .01);
  if (f.draw) { c.save(); try { f.draw(c, DEMO, t); } catch (e) {} c.restore(); }
  c.restore();
};

/* ============ halaman ============ */
const MP_VER = '0.10.14';
const MP_JS = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/vision_bundle.mjs`;
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VER}/wasm`;
const MP_MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

const X = { filter: 0, facing: 'user', timer: 0, stream: null, lm: null, lmState: 'idle', lmMode: 'VIDEO', raf: 0, lastT: -1, faces: [], mode: 'live', still: null, busy: false, result: null };
let cv, ctx, video;

FS.initFilters = () => {
  cv = $('#fxCv'); ctx = cv.getContext('2d'); video = $('#fxVideo');
  const strip = $('#fxStrip');
  const all = [{ id:'none', name:'Tanpa filter', ico:'🚫' }, ...FILTERS];
  all.forEach((f, i) => {
    const b = document.createElement('button'); b.className = 'fxb' + (i === 0 ? ' on' : ''); b.dataset.i = i; b.type = 'button';
    const th = document.createElement('canvas'); th.width = th.height = 96; th.className = 'fxth';
    if (i === 0) { const c = th.getContext('2d'); c.font = '44px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🚫', 48, 50); } else FS.drawDemoFace(th, f);
    const s = document.createElement('span'); s.textContent = f.name;
    b.append(th, s); b.onclick = () => selectFilter(i); strip.appendChild(b);
  });
  $('#fxCount').textContent = FILTERS.length;
  $('#fxFlip').onclick = () => { X.facing = X.facing === 'user' ? 'environment' : 'user'; startCam(); };
  $('#fxTimer').onclick = () => { X.timer = X.timer ? 0 : 3; $('#fxTimer').textContent = X.timer ? '⏱️ Timer 3d' : '⏱️ Timer mati'; };
  $('#fxShot').onclick = () => shoot();
  $('#fxNative').onclick = () => $('#fxNativeIn').click();
  $('#fxUpload').onclick = () => $('#fxUploadIn').click();
  ['fxNativeIn', 'fxUploadIn'].forEach(id => { $('#' + id).onchange = e => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) loadStill(f); }; });
  $('#fxAgain').onclick = () => { X.result = null; X.still = null; X.mode = 'live'; setHint(''); showBar(false); startCam(); };
  $('#fxSave').onclick = async () => { if (X.result) FS.saveFile(X.result, `FrameSAP-filter-${Date.now()}.png`); };
  $('#fxShare').onclick = async () => {
    try { if (!X.result) return; const file = new File([X.result], 'FrameSAP-filter.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'FrameSAP.id' }); else FS.toast('Fitur bagikan belum didukung di sini. Pakai Download ya');
    } catch (e) { if (e && e.name !== 'AbortError') FS.toast('Tidak bisa membagikan, coba Download'); }
  };
  if (navigator.share && navigator.canShare) $('#fxShare').hidden = false;
  FS.pages.filter = { enter, leave };
};

function selectFilter(i){
  X.filter = i; $$('#fxStrip .fxb').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  const f = i ? FILTERS[i - 1] : null; $('#fxName').textContent = f ? `${f.ico} ${f.name}` : 'Tanpa filter';
  const b = $(`#fxStrip .fxb[data-i="${i}"]`); if (b && b.scrollIntoView) b.parentNode.scrollTo({ left: b.offsetLeft - b.parentNode.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' });
  if (X.mode === 'still') renderStill();
}

function enter(){
  $('#fxName').textContent = X.filter ? `${FILTERS[X.filter - 1].ico} ${FILTERS[X.filter - 1].name}` : 'Tanpa filter';
  ensureLandmarker();
  if (X.mode === 'live' && !X.result) startCam(); else if (X.mode === 'still') renderStill();
}
function leave(){ stopCam(); cancelAnimationFrame(X.raf); }

function setNotice(msg){ const n = $('#fxNotice'); n.textContent = msg || ''; n.hidden = !msg; }
function setHint(msg){ const h = $('#fxHint'); h.textContent = msg || ''; h.hidden = !msg; }

async function ensureLandmarker(){
  if (X.lm || X.lmState === 'loading') return;
  X.lmState = 'loading'; setHint('Memuat pelacak wajah…');
  try {
    const mod = await import(MP_JS), fs = await mod.FilesetResolver.forVisionTasks(MP_WASM);
    const mk = delegate => mod.FaceLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: MP_MODEL, delegate }, runningMode: 'VIDEO', numFaces: 4 });
    try { X.lm = await mk('GPU'); } catch (e) { X.lm = await mk('CPU'); }
    X.lmMode = 'VIDEO'; X.lmState = 'ready'; setHint('');
    if (X.mode === 'still') renderStill();
  } catch (e) {
    X.lmState = 'fail'; setHint('');
    setNotice('Pelacak wajah belum bisa dimuat. Pastikan internet aktif dan situs dibuka lewat HTTPS, lalu muat ulang halaman. Kamera tetap jalan tanpa filter.');
  }
}

function canvasSize(portrait){ const L = 1280, S = 960; return portrait ? [S, L] : [L, S]; }
async function startCam(){
  stopCam(); setNotice('');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setNotice('Kamera live belum bisa dipakai di halaman ini. Pakai tombol “Foto pakai kamera HP” atau “Upload foto”, atau buka situs lewat HTTPS di Safari/Chrome.'); drawIdle(); return; }
  try {
    X.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: X.facing, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
    if (FS.route !== 'filter') { stopCam(); return; }
    video.srcObject = X.stream; await video.play().catch(() => {});
    $('#fxEmpty').hidden = true; X.lastT = -1; loop();
  } catch (e) {
    X.stream = null; drawIdle();
    setNotice(e && e.name === 'NotAllowedError' ? 'Akses kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai “Foto pakai kamera HP” / “Upload foto”.' : 'Kamera live tidak bisa dibuka di sini. Pakai “Foto pakai kamera HP” atau “Upload foto”, atau buka situs ini langsung di browser lewat HTTPS.');
  }
}
function stopCam(){ if (X.stream) { X.stream.getTracks().forEach(t => t.stop()); X.stream = null; } if (video) video.srcObject = null; cancelAnimationFrame(X.raf); }
function drawIdle(){ $('#fxEmpty').hidden = false; }

/* gambar sumber (video / gambar) ke kanvas dengan crop "cover", dan petakan titik normalisasi → piksel kanvas */
function fit(srcW, srcH, W, H, mirror){
  const s = Math.max(W / srcW, H / srcH), dw = srcW * s, dh = srcH * s, dx = (W - dw) / 2, dy = (H - dh) / 2;
  const map = (nx, ny) => { let x = dx + nx * dw; const y = dy + ny * dh; if (mirror) x = W - x; return [x, y]; };
  return { dx, dy, dw, dh, map };
}
function drawFrame(src, sw, sh, mirror, t, faces, W, H){
  const f = fit(sw, sh, W, H, mirror);
  ctx.save(); if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); ctx.drawImage(src, W - f.dx - f.dw, f.dy, f.dw, f.dh); } else ctx.drawImage(src, f.dx, f.dy, f.dw, f.dh); ctx.restore();
  const fl = X.filter ? FILTERS[X.filter - 1] : null;
  if (fl) faces.forEach(lm => paintFilter(ctx, fl, geometry(lm, W, H, f.map), t));
}

function loop(){
  X.raf = requestAnimationFrame(loop);
  if (!video || video.readyState < 2 || !video.videoWidth) return;
  const vw = video.videoWidth, vh = video.videoHeight, [W, H] = canvasSize(vh > vw);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; cv.style.aspectRatio = `${W}/${H}`; $('#fxStage').style.aspectRatio = `${W}/${H}`; }
  if (X.lm && video.currentTime !== X.lastT) {
    X.lastT = video.currentTime;
    try { if (X.lmMode !== 'VIDEO') { X.lm.setOptions({ runningMode: 'VIDEO' }); X.lmMode = 'VIDEO'; } const r = X.lm.detectForVideo(video, performance.now()); X.faces = r.faceLandmarks || []; } catch (e) { X.faces = []; }
    if (X.filter && X.lmState === 'ready') setHint(X.faces.length ? '' : 'Arahkan wajahmu ke kamera 🙂');
    else if (X.lmState === 'ready') setHint('');
  }
  drawFrame(video, vw, vh, X.facing === 'user', performance.now() / 1000, X.filter ? X.faces : [], W, H);
}

async function shoot(){
  if (X.busy) return;
  if (!X.stream) { FS.toast('Kamera live belum aktif. Pakai “Foto pakai kamera HP” atau “Upload foto” ya'); return; }
  X.busy = true; const cnt = $('#fxCnt');
  if (X.timer) for (let n = X.timer; n > 0; n--) { cnt.textContent = n; cnt.hidden = false; cnt.classList.remove('pop'); void cnt.offsetWidth; cnt.classList.add('pop'); await new Promise(r => setTimeout(r, 1000)); }
  cnt.hidden = true;
  const fl = $('#fxFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const blob = await FS.toBlob(cv); X.busy = false; finish(blob);
}
function finish(blob){ X.result = blob; stopCam(); showBar(true); FS.confetti && FS.confetti(); }
function showBar(on){ $('#fxCtl').hidden = on; $('#fxBar').hidden = !on; }

/* foto dari kamera bawaan HP / galeri → deteksi wajah mode IMAGE */
async function loadStill(file){
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    X.still = bmp; X.mode = 'still'; stopCam(); setNotice('');
    await ensureLandmarker(); if (!X.lm) { const t0 = Date.now(); while (X.lmState === 'loading' && Date.now() - t0 < 20000) await new Promise(r => setTimeout(r, 200)); }
    renderStill();
  } catch (e) { FS.toast('Foto tidak bisa dibuka'); }
}
async function renderStill(){
  const bmp = X.still; if (!bmp) return;
  const [W, H] = canvasSize(bmp.height > bmp.width); cv.width = W; cv.height = H; $('#fxStage').style.aspectRatio = `${W}/${H}`; $('#fxEmpty').hidden = true;
  let faces = [];
  if (X.lm) { try { if (X.lmMode !== 'IMAGE') { await X.lm.setOptions({ runningMode: 'IMAGE' }); X.lmMode = 'IMAGE'; } faces = X.lm.detect(bmp).faceLandmarks || []; } catch (e) {} }
  drawFrame(bmp, bmp.width, bmp.height, false, 1.2, X.filter ? faces : [], W, H);
  setHint(X.filter && X.lm && !faces.length ? 'Wajah tidak terdeteksi di foto ini' : (X.filter && !X.lm ? 'Pelacak wajah belum siap' : ''));
  X.result = await FS.toBlob(cv); showBar(true);
}

/* untuk uji otomatis */
FS._fx = { geometry, paintFilter, DEMO, X };
})(window.FS);
