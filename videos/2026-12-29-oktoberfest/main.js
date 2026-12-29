// Das Ampelmännchen (colour) — page entry: window.render(t) draws frame t (1080×1920).
import { textures } from './engine/toon.js';
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(["400 80px Oleo", "80px Slab", "80px Bebas", "800 84px Jost", "600 30px Jost"].map(f => document.fonts.load(f)));
textures();
const film = await import('./film.js');
window.EV = film.events(); window.DUR = film.DUR;
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); window.NOCAP = t >= 1000; window.NOTAG = t >= 2000; film.renderFilm(g, t >= 2000 ? t - 2000 : t >= 1000 ? t - 1000 : t); };
window.TEXTS = t => { const c = film.cueAt(t); return c ? [{ id: 'sub', text: c.text, x0: 50, y0: 1000, x1: 1030, y1: 1260 }] : []; };
window.READY = true;
