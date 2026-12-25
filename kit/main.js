// Der Hauptmann von Köpenick — page entry: window.render(t) draws frame t (1080×1920).
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['400 40px "Old Standard TT"', 'italic 400 40px "Old Standard TT"', '700 40px "Old Standard TT"', '900 40px "Playfair Display SC"', '700 40px "Playfair Display SC"'].map(f => document.fonts.load(f)));
const film = await import('./film.js');
window.EV = film.events();
window.DUR = film.DUR;
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t); };
window.TEXTS = t => { const c = film.cueAt(t); return c ? [{ id: 'sub', text: c.text, x0: 40, y0: 1430, x1: 1040, y1: 1600 }] : []; };
window.READY = true;
