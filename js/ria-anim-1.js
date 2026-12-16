/* Réalisations IA — animations, lot 1 : le principe, la diffusion, les pas, l'espace latent, l'attention. */
(function () {
    'use strict';
    var A = window.RIA_ANIMS, U = window.RIA_U, S = U.S, T = U.T, seg = U.seg, ease = U.ease;

    /* ===== Les entrées du modèle ===== */
    A['a-entrees'] = {
        titre: 'Ce que reçoit le modèle vidéo, et ce qu\'il rend',
        duree: 22,
        creer: function (scene, P) {
            var W = 500, Hh = 470;
            var svg = U.svg(scene, W, Hh, 'Cinq entrées convergent vers le modèle SCAIL-2, qui rend la vidéo finale.');
            var noms = P.noms || ['Vidéo pilote', 'Masque', 'Photo', 'Texte', 'Ancres'];
            var cadres = [], chats = [];
            var fx = function (i) { return 8 + i * 98; };
            var fy = 18, fw = 88, fh = 74;
            var g0 = S('g', {}, svg);
            for (var i = 0; i < 5; i++) {
                var g = S('g', { 'class': 'entree' }, g0);
                var clip = 'ce' + i + Math.floor(Math.random() * 1e6);
                var cp = S('clipPath', { id: clip }, g); S('rect', { x: fx(i), y: fy, width: fw, height: fh, rx: 7 }, cp);
                var gi = S('g', { 'clip-path': 'url(#' + clip + ')' }, g);
                if (i === 0) { U.decor(gi, 'nuit', fx(i), fy, fw, fh); chats.push(U.chat(gi, { robe: 'blanc', x: fx(i) + fw / 2, y: fy + fh - 4, s: .62 })); }
                if (i === 1) { U.decor(gi, 'blanc', fx(i), fy, fw, fh); chats.push(U.chat(gi, { robe: 'masque', x: fx(i) + fw / 2, y: fy + fh - 4, s: .62 })); }
                if (i === 2) { U.decor(gi, 'noir', fx(i), fy, fw, fh); var cm = U.chat(gi, { robe: 'mickey', x: fx(i) + fw / 2, y: fy + fh - 4, s: .62 }); cm.poser(0, { brasG: 20, brasD: -20, bascule: 0, tete: 0, queue: .2, pas: 0 }); }
                if (i === 3) {
                    U.decor(gi, 'nuit', fx(i), fy, fw, fh);
                    var tx = S('text', { x: fx(i) + 5, y: fy + 20, 'class': 'st st-mono', 'font-size': 10 }, gi);
                    ['“A slim young', 'brown tabby', 'kitten with', 'dark stripes…”'].forEach(function (l, k) {
                        var ts = S('tspan', { x: fx(i) + 6, dy: k ? 15 : 0 }, tx); ts.textContent = l;
                    });
                }
                if (i === 4) {
                    U.decor(gi, 'nuit', fx(i), fy, fw, fh);
                    for (var k = 0; k < 5; k++) {
                        S('rect', { x: fx(i) + 4 + k * 16.5, y: fy + 18, width: 14, height: 38, rx: 2, fill: '#3a2c4f', stroke: '#ffc46b', 'stroke-width': 1 }, gi);
                        var c = U.chat(gi, { robe: 'mickey', x: fx(i) + 11 + k * 16.5, y: fy + 53, s: .28 }); c.poser(.6 + k * .02);
                    }
                }
                S('rect', { x: fx(i), y: fy, width: fw, height: fh, rx: 7, fill: 'none', 'class': 'cadre' }, g);
                T(g, fx(i) + fw / 2, fy + fh + 22, noms[i], { 'text-anchor': 'middle', 'class': 'st st-b' });
                cadres.push(g);
            }
            var traits = [];
            var mx = 250, my = 205;
            for (var j = 0; j < 5; j++) {
                var d = 'M' + (fx(j) + fw / 2) + ',' + (fy + fh + 32) + ' C' + (fx(j) + fw / 2) + ',' + (my - 30) + ' ' + mx + ',' + (my - 50) + ' ' + mx + ',' + (my - 8);
                traits.push(S('path', { d: d, 'class': 'flux' }, svg));
            }
            var mod = S('g', { 'class': 'modele' }, svg);
            S('rect', { x: 120, y: my - 8, width: 260, height: 62, rx: 12 }, mod);
            T(mod, 250, my + 20, P.modele || 'SCAIL-2 14B', { 'text-anchor': 'middle', 'class': 'st st-b st-grand' });
            T(mod, 250, my + 42, P.sousModele || 'redessine tout le cadre, en 6 à 8 pas', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var sortie = S('path', { d: 'M250,' + (my + 54) + ' V' + (my + 84), 'class': 'flux' }, svg);
            var og = S('g', {}, svg);
            var clip2 = 'cs' + Math.floor(Math.random() * 1e6);
            var cp2 = S('clipPath', { id: clip2 }, og); S('rect', { x: 150, y: my + 88, width: 200, height: 170, rx: 10 }, cp2);
            var oi = S('g', { 'clip-path': 'url(#' + clip2 + ')' }, og);
            U.decor(oi, P.decor || 'palais', 150, my + 88, 200, 170);
            var chatS = U.chat(oi, { robe: 'mickey', x: 250, y: my + 250, s: 1.32 });
            var bruit = S('g', {}, oi);
            var r = U.hasard(7);
            for (var b = 0; b < 160; b++) S('rect', { x: 150 + r() * 196, y: my + 88 + r() * 166, width: 5, height: 5, fill: 'hsl(' + Math.floor(r() * 360) + ',30%,' + Math.floor(30 + r() * 50) + '%)' }, bruit);
            S('rect', { x: 150, y: my + 88, width: 200, height: 170, rx: 10, fill: 'none', 'class': 'cadre cadre-sortie' }, og);
            T(og, 250, my + 88 + 170 + 0, '', {});

            var ph = [
                { a: 0, t: '<b>1. La vidéo pilote</b> : une vraie vidéo, préparée. Elle donne le <b>mouvement</b>, le cadrage et le rythme. Le modèle la lit directement, sans squelette.' },
                { a: .14, t: '<b>2. Le masque</b> : la silhouette du personnage, image par image. Il dit <b>où</b> dessiner.' },
                { a: .28, t: '<b>3. La photo de référence</b> : une photo de Mickey, détourée sur fond noir. Elle dit <b>qui</b> dessiner : cet individu-là, pas « un » chat tigré.' },
                { a: .42, t: '<b>4. Le texte</b>, en anglais : la scène, la lumière, les objets visibles. Il décrit un <b>type</b>, jamais un individu.' },
                { a: .54, t: '<b>5. Les images d\'ancrage</b> : les dernières images du morceau précédent. Elles assurent la <b>continuité</b> d\'un morceau à l\'autre.' },
                { a: .66, t: '<b>6. Le modèle combine les cinq signaux</b> : il part d\'une neige aléatoire et la nettoie en quelques pas, en respectant tout ce qu\'on lui impose.' },
                { a: .8, t: '<b>7. Le résultat</b> : même mouvement, même cadrage, Mickey à la place. Le modèle n\'invente que ce qu\'on ne lui a pas imposé.' }
            ];
            if (P.phases) ph = P.phases;
            return {
                phases: ph, pReduit: .95,
                rendre: function (p) {
                    var t = (p * 22) / 1.6;
                    chats[0].poser(t); chats[1].poser(t); chatS.poser(t);
                    for (var i = 0; i < 5; i++) {
                        var a = .14 * i, actif = p >= a && p < (i < 4 ? a + .14 : .66);
                        var vu = p >= a;
                        cadres[i].style.opacity = vu ? (actif || p >= .66 ? 1 : .45) : .12;
                        cadres[i].classList.toggle('actif', actif);
                        traits[i].style.opacity = vu ? 1 : 0;
                        traits[i].classList.toggle('coule', p >= .66);
                    }
                    var m = seg(p, .66, .8);
                    mod.style.opacity = .25 + .75 * Math.max(m, p >= .66 ? 1 : 0);
                    mod.classList.toggle('pulse', p >= .66 && p < .82);
                    sortie.style.opacity = p >= .74 ? 1 : 0;
                    sortie.classList.toggle('coule', p >= .74);
                    var o = seg(p, .72, .92);
                    og.style.opacity = p >= .7 ? 1 : .15;
                    bruit.style.opacity = 1 - ease(o);
                    chatS.g.style.opacity = ease(o);
                }
            };
        }
    };

    /* ===== La diffusion : une image qui sort du bruit ===== */
    A['a-diffusion'] = {
        titre: 'La diffusion : une image qui sort du bruit, pas à pas',
        creer: function (scene, P) {
            var NV = P.pas || 6, N = Math.min(NV, 8);
            function vrai(k) { return Math.round(k * NV / N); }
            var boite = U.H('div', { 'class': 'diff' }, scene);
            var cv = U.H('canvas', { width: 270, height: 480, 'class': 'diff-cv', role: 'img', 'aria-label': 'Une image qui apparaît progressivement à partir d\'une neige aléatoire.' }, boite);
            var info = U.H('div', { 'class': 'diff-info' }, boite);
            var lPas = U.H('div', { 'class': 'diff-pas' }, info);
            var jauge = U.H('div', { 'class': 'jauge' }, info);
            var jaugeIn = U.H('span', {}, jauge);
            var lBruit = U.H('div', { 'class': 'diff-bruit' }, info);
            var vign = U.H('div', { 'class': 'diff-vignettes' }, info);
            var vcs = [];
            for (var k = 0; k <= N; k++) { var vc = U.H('canvas', { width: 54, height: 96, title: 'Pas ' + vrai(k) }, vign); vcs.push(vc); }
            var ctx = cv.getContext('2d');
            var img = null, bruit = document.createElement('canvas'), petit = document.createElement('canvas');
            bruit.width = 270; bruit.height = 480;
            var bctx = bruit.getContext('2d'), id = bctx.createImageData(270, 480), r = U.hasard(P.graine || 42);
            for (var i = 0; i < id.data.length; i += 4) {
                var g = 128 + (r() + r() + r() - 1.5) * 120;
                id.data[i] = g + (r() - .5) * 90; id.data[i + 1] = g + (r() - .5) * 90; id.data[i + 2] = g + (r() - .5) * 90; id.data[i + 3] = 255;
            }
            bctx.putImageData(id, 0, 0);
            var dernier = -1;
            function dessiner(c, sigma) {
                var x = c.getContext('2d'), w = c.width, h = c.height;
                x.clearRect(0, 0, w, h);
                if (img) {
                    var f = U.lerp(1, .025, Math.pow(sigma, .8));
                    var pw = Math.max(2, Math.round(w * f)), phh = Math.max(3, Math.round(h * f));
                    petit.width = pw; petit.height = phh;
                    var pc = petit.getContext('2d'); pc.imageSmoothingEnabled = true;
                    var z = P.zone || [0, 0, 1, 1];
                    var bx = img.width * z[0], by = img.height * z[1], bw = img.width * (z[2] - z[0]), bh = img.height * (z[3] - z[1]);
                    var ri = bw / bh, rc = w / h, sw = bw, sh = bh, sx = bx, sy = by;
                    if (ri > rc) { sw = bh * rc; sx = bx + (bw - sw) / 2; } else { sh = bw / rc; sy = by + (bh - sh) / 2; }
                    pc.drawImage(img, sx, sy, sw, sh, 0, 0, pw, phh);
                    x.imageSmoothingEnabled = true; x.drawImage(petit, 0, 0, w, h);
                }
                x.globalAlpha = sigma; x.drawImage(bruit, 0, 0, w, h); x.globalAlpha = 1;
            }
            U.chargerImage(P.image || 'assets/video/realisations/orientale.jpg', function (im) {
                img = im;
                vcs.forEach(function (c, k) { dessiner(c, 1 - k / N); });
                dernier = -1; lect.redessiner();
            });
            var lect = arguments[2];
            var phases = [{ a: 0, t: '<b>Départ</b> : une neige aléatoire, fixée par la <b>graine</b>. Le modèle ne voit que ce bruit, plus ' + (P.fixe ? 'la consigne écrite.' : 'les consignes (pilote, masque, photo, texte).') + '' }];
            for (var s = 1; s <= N; s++) {
                phases.push({
                    a: s / (N + 1), t: s < N
                        ? '<b>Pas ' + vrai(s) + ' sur ' + NV + '</b> : le modèle estime ce qui se cache sous le bruit, puis en retire une part. ' + (s <= N / 2 ? 'Les grandes formes (silhouette, pose, couleurs) se décident d\'abord.' : 'Puis viennent les détails : rayures, poils, reflets.')
                        : '<b>Pas ' + NV + ' sur ' + NV + '</b> : l\'image est nette. ' + (P.fixe ? 'Le vrai modèle fait ce travail sur une version compressée de l\'image (l\'espace latent).' : 'Le vrai modèle fait ce travail sur une version compressée de la vidéo (l\'espace latent), pour toutes les images d\'un morceau à la fois.')
                });
            }
            return {
                phases: phases, pReduit: .999,
                rendre: function (p) {
                    var x = p * (N + 1), k = Math.floor(x), f = ease(U.clamp((x - k) / .45, 0, 1));
                    var sig = U.clamp(1 - (Math.min(k, N) - 1 + f) / N, 0, 1);
                    if (k === 0) sig = 1;
                    if (k > N) sig = 0;
                    var cle = Math.round(sig * 400);
                    if (cle !== dernier) { dessiner(cv, sig); dernier = cle; }
                    lPas.textContent = 'Pas ' + vrai(Math.min(N, Math.max(0, k))) + ' / ' + NV;
                    jaugeIn.style.width = (sig * 100).toFixed(1) + '%';
                    lBruit.textContent = 'Bruit restant : ' + Math.round(sig * 100) + ' %';
                    vcs.forEach(function (c, j) { c.classList.toggle('actif', j === Math.min(N, k)); });
                }
            };
        }
    };

    /* ===== Les pas et le shift ===== */
    A['a-pas-shift'] = {
        titre: 'Le shift : où le modèle met son effort, pas après pas',
        duree: 12,
        creer: function (scene, P, lect) {
            var etat = { shift: P.shift || 5, pas: P.pas || 6 };
            var W = 480, Hh = 290, x0 = 58, x1 = 300, y0 = 30, y1 = 220;
            var svg = U.svg(scene, W, Hh, 'Courbe du bruit restant à chaque pas selon la valeur du shift.');
            S('line', { x1: x0, y1: y1, x2: x1, y2: y1, 'class': 'axe' }, svg);
            S('line', { x1: x0, y1: y0, x2: x0, y2: y1, 'class': 'axe' }, svg);
            T(svg, x0 - 8, y0 + 5, '100 %', { 'text-anchor': 'end', 'class': 'st st-s' });
            T(svg, x0 - 8, y1, '0 %', { 'text-anchor': 'end', 'class': 'st st-s' });
            T(svg, (x0 + x1) / 2, y1 + 30, 'pas de calcul →', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var tl = T(svg, 14, (y0 + y1) / 2, 'bruit restant', { 'class': 'st st-s', transform: 'rotate(-90 14 ' + (y0 + y1) / 2 + ')', 'text-anchor': 'middle' });
            S('line', { x1: x0, y1: (y0 + y1) / 2, x2: x1, y2: (y0 + y1) / 2, 'class': 'axe-moitie' }, svg);
            T(svg, x1 - 2, (y0 + y1) / 2 - 6, 'formes ↑  détails ↓', { 'text-anchor': 'end', 'class': 'st st-s st-or' });
            var lin = S('polyline', { 'class': 'courbe-ref' }, svg);
            var courbe = S('polyline', { 'class': 'courbe' }, svg);
            var points = S('g', {}, svg);
            var curseurPt = S('circle', { r: 7, 'class': 'point-actif' }, svg);
            var cg = S('g', {}, svg);
            S('rect', { x: 330, y: 40, width: 130, height: 180, rx: 10, fill: '#0c1220', stroke: 'rgba(159,220,255,.3)' }, cg);
            var flou = 'fl' + Math.floor(Math.random() * 1e6);
            var f = S('filter', { id: flou, x: '-50%', y: '-50%', width: '200%', height: '200%' }, cg);
            var fb = S('feGaussianBlur', { stdDeviation: 0 }, f);
            var cgi = S('g', { filter: 'url(#' + flou + ')' }, cg);
            var silh = U.chat(cgi, { robe: 'gris', x: 395, y: 205, s: 1.35 }); silh.poser(.15, { bascule: 0 });
            var fin = U.chat(cgi, { robe: 'mickey', x: 395, y: 205, s: 1.35 }); fin.poser(.15, { bascule: 0 });
            var bg = S('g', {}, svg);
            var b1 = S('rect', { x: x0, y: 256, height: 14, rx: 4, fill: '#ffc46b' }, bg);
            var b2 = S('rect', { y: 256, height: 14, rx: 4, fill: '#5ab8ff' }, bg);
            var tb = T(bg, x0, 286, '', { 'class': 'st st-s' });
            function sig(t, s) { return s * t / (1 + (s - 1) * t); }
            var pts = [];
            function calc() {
                pts = [];
                for (var i = 0; i <= etat.pas; i++) { var t = 1 - i / etat.pas; pts.push(sig(t, etat.shift)); }
                var X = function (i) { return x0 + (x1 - x0) * i / etat.pas; }, Y = function (v) { return y1 - (y1 - y0) * v; };
                courbe.setAttribute('points', pts.map(function (v, i) { return X(i) + ',' + Y(v); }).join(' '));
                lin.setAttribute('points', x0 + ',' + y0 + ' ' + x1 + ',' + y1);
                while (points.firstChild) points.removeChild(points.firstChild);
                pts.forEach(function (v, i) { S('circle', { cx: X(i), cy: Y(v), r: etat.pas > 20 ? 2.2 : 4, 'class': 'point' }, points); });
                var formes = 0; for (var k = 0; k < etat.pas; k++) if (pts[k] > .5) formes++;
                var L = x1 - x0;
                b1.setAttribute('width', Math.max(0, L * formes / etat.pas)); b2.setAttribute('x', x0 + L * formes / etat.pas); b2.setAttribute('width', Math.max(0, L * (etat.pas - formes) / etat.pas));
                tb.textContent = formes + ' pas sur les grandes formes · ' + (etat.pas - formes) + ' sur les détails';
                calc.X = X; calc.Y = Y;
            }
            calc();
            // Commandes
            var ex = lect.extra;
            var l1 = U.H('label', { 'class': 'reglage' }, ex); U.H('span', {}, l1, 'Shift');
            var r1 = U.H('input', { type: 'range', min: 1, max: 10, step: .5, value: etat.shift }, l1); var v1 = U.H('output', {}, l1, String(etat.shift));
            var l2 = U.H('label', { 'class': 'reglage' }, ex); U.H('span', {}, l2, 'Nombre de pas');
            var r2 = U.H('input', { type: 'range', min: 4, max: 40, step: 1, value: etat.pas }, l2); var v2 = U.H('output', {}, l2, String(etat.pas));
            var pre = U.H('div', { 'class': 'preselections' }, ex);
            [
                ['Recette d\'origine : shift 8 réel, 6 pas', 8, 6],
                ['Recette « vraie vidéo » : shift 1, 8 pas', 1, 8],
                ['Sans distillation : 40 pas', 5, 40]
            ].forEach(function (x) {
                var b = U.H('button', { type: 'button' }, pre, x[0]);
                b.addEventListener('click', function () { etat.shift = x[1]; etat.pas = x[2]; r1.value = x[1]; r2.value = x[2]; v1.textContent = x[1]; v2.textContent = x[2]; calc(); lect.redessiner(); });
            });
            r1.addEventListener('input', function () { etat.shift = +r1.value; v1.textContent = r1.value; calc(); lect.redessiner(); });
            r2.addEventListener('input', function () { etat.pas = +r2.value; v2.textContent = r2.value; calc(); lect.redessiner(); });
            return {
                pReduit: .999,
                rendre: function (p) {
                    var x = p * 1.15 * etat.pas, i = Math.min(etat.pas, Math.floor(x)), fr = U.clamp(x - i, 0, 1);
                    var v = i >= etat.pas ? 0 : U.lerp(pts[i], pts[i + 1], ease(fr));
                    curseurPt.setAttribute('cx', calc.X(Math.min(etat.pas, i + (i < etat.pas ? ease(fr) : 0))));
                    curseurPt.setAttribute('cy', calc.Y(v));
                    fb.setAttribute('stdDeviation', (v * 9).toFixed(2));
                    silh.g.style.opacity = U.clamp(1.25 - v * 1.25, 0, 1);
                    fin.g.style.opacity = U.clamp((.55 - v) / .45, 0, 1);
                    this._v = v; this._i = Math.min(i, etat.pas);
                },
                legende: function () {
                    var v = this._v || 0, i = this._i || 0;
                    return '<b>Pas ' + i + ' / ' + etat.pas + '</b> — bruit restant ' + Math.round(v * 100) + ' %. ' +
                        (v > .5 ? 'Tant que le bruit domine, le modèle décide des <b>grandes formes</b> : la silhouette, la pose.' : 'Sous 50 % de bruit, il travaille les <b>détails fins</b> : rayures, poils, yeux.') +
                        ' Un shift élevé garde le bruit fort plus longtemps : plus de pas pour les formes, moins pour les détails.';
                }
            };
        }
    };

    /* ===== L'espace latent ===== */
    A['a-latent'] = {
        titre: 'Travailler en petit : des pixels à l\'espace latent',
        duree: 20,
        creer: function (scene, P) {
            var W = 480, Hh = 330;
            var svg = U.svg(scene, W, Hh, 'Une fenêtre de 33 images compressée en 9 images latentes de 16 canaux.');
            var cols = 12, rows = 21, cw = 7, x0 = 36, y0 = 92;
            var pile = S('g', {}, svg);
            var plaques = [];
            for (var i = 32; i >= 1; i--) plaques.push(S('rect', { width: cols * cw, height: rows * cw, rx: 2, 'class': 'plaque' }, pile));
            var face = S('g', {}, svg);
            var cellules = [];
            for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
                cellules.push(S('rect', { x: x0 + x * cw, y: y0 + y * cw, width: cw, height: cw, fill: '#334' }, face));
            }
            var grille = S('g', { 'class': 'grille' }, svg);
            for (var gx = 0; gx <= cols; gx += 2) S('line', { x1: x0 + gx * cw, y1: y0, x2: x0 + gx * cw, y2: y0 + rows * cw }, grille);
            for (var gy = 0; gy <= rows; gy += 2) S('line', { x1: x0, y1: y0 + gy * cw, x2: x0 + cols * cw, y2: y0 + Math.min(gy, rows) * cw }, grille);
            var loupe = S('g', {}, svg);
            S('rect', { x: x0 + 4 * cw, y: y0 + 6 * cw, width: cw, height: cw, fill: 'none', stroke: '#ffc46b', 'stroke-width': 2 }, loupe);
            S('line', { x1: x0 + 5 * cw, y1: y0 + 6.5 * cw, x2: 200, y2: 120, stroke: '#ffc46b', 'stroke-width': 1.5 }, loupe);
            var bulle = S('g', {}, loupe);
            S('rect', { x: 200, y: 96, width: 150, height: 50, rx: 8, fill: '#0c1220', stroke: '#ffc46b' }, bulle);
            var tR = T(bulle, 212, 118, '1 pixel = 3 nombres', { 'class': 'st st-b' });
            var tR2 = T(bulle, 212, 136, 'rouge · vert · bleu', { 'class': 'st st-s' });
            // Bloc latent
            var lat = S('g', {}, svg);
            var couches = [];
            for (var c = 0; c < 16; c++) couches.push(S('rect', { x: 330 + c * 3, y: 150 - c * 3, width: 70, height: 70, rx: 3, fill: 'hsl(' + (200 + c * 9) + ',55%,' + (28 + c * 2) + '%)', stroke: 'rgba(0,0,0,.4)' }, lat));
            T(lat, 380, 250, '1 position latente', { 'text-anchor': 'middle', 'class': 'st st-b' });
            T(lat, 380, 268, '= 16 nombres (canaux)', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var fl = U.fleche(svg, 200, 190, 318, 200, 'fleche fleche-or');
            // Compteur
            var cpt = S('g', {}, svg);
            var tc = T(cpt, 330, 296, '', { 'text-anchor': 'middle', 'class': 'st st-b st-grand' });
            var tc2 = T(cpt, 330, 318, '', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var tPile = T(svg, x0 + cols * cw / 2, y0 + rows * cw + 24, '', { 'text-anchor': 'middle', 'class': 'st st-b' });
            // Couleurs depuis une vraie image
            U.chargerImage(P.image || 'assets/video/realisations/orientale.jpg', function (im) {
                var c = document.createElement('canvas'); c.width = cols; c.height = rows;
                var x = c.getContext('2d'); x.drawImage(im, 0, 0, cols, rows);
                var d = x.getImageData(0, 0, cols, rows).data;
                cellules.forEach(function (r, i) { r.__c = [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]; r.setAttribute('fill', 'rgb(' + r.__c.join(',') + ')'); });
                var dd = []; for (var by = 0; by < rows; by += 2) for (var bx = 0; bx < cols; bx += 2) {
                    var s = [0, 0, 0], n = 0;
                    for (var yy = by; yy < Math.min(rows, by + 2); yy++) for (var xx = bx; xx < bx + 2; xx++) { var k = (yy * cols + xx) * 4; s[0] += d[k]; s[1] += d[k + 1]; s[2] += d[k + 2]; n++; }
                    dd.push({ bx: bx, by: by, c: s.map(function (v) { return Math.round(v / n); }) });
                }
                cellules.forEach(function (r, i) { var x = i % cols, y = Math.floor(i / cols); var b = dd.filter(function (q) { return q.bx === x - x % 2 && q.by === y - y % 2; })[0]; r.__b = b ? b.c : r.__c; });
            });
            return {
                phases: [
                    { a: 0, t: '<b>Une image, c\'est une grille de nombres</b> : chaque pixel en porte trois (rouge, vert, bleu). Une image de travail de 512 × 896 pixels en contient 1,4 million.' },
                    { a: .18, t: '<b>Une fenêtre, c\'est 33 images</b> d\'un coup : plus de 45 millions de nombres. Trop pour faire travailler un modèle de 14 milliards de paramètres sur un PC portable.' },
                    { a: .36, t: '<b>Le VAE compresse</b> : chaque carré de 8 × 8 pixels devient une seule position, décrite par 16 nombres, les <b>canaux</b>. L\'image devient une maquette 8 fois plus petite en largeur et en hauteur.' },
                    { a: .58, t: '<b>Dans le temps aussi</b> : la 1re image est gardée seule, les suivantes sont regroupées par 4. 33 images deviennent 9 images latentes (33 = 1 + 4 × 8).' },
                    { a: .76, t: '<b>Résultat</b> : 9 × 64 × 112 × 16 ≈ 1,03 million de nombres, 44 fois moins. Tout le débruitage se fait sur cette maquette, l\'<b>espace latent</b>.' },
                    { a: .9, t: '<b>À la fin</b>, le décodeur du VAE fait le chemin inverse : la maquette redevient 33 images en pixels.' }
                ],
                rendre: function (p) {
                    var nPl = p < .18 ? 0 : (p < .58 ? Math.round(32 * seg(p, .18, .3)) : Math.round(U.lerp(32, 8, ease(seg(p, .58, .74)))));
                    if (p >= .9) nPl = Math.round(U.lerp(8, 32, ease(seg(p, .9, 1))));
                    var esp = p >= .58 && p < .9 ? U.lerp(2, 4.5, ease(seg(p, .58, .74))) : 2;
                    plaques.forEach(function (r, i) {
                        var k = 32 - i; var vis = k <= nPl;
                        r.setAttribute('x', x0 + k * esp); r.setAttribute('y', y0 - k * esp);
                        r.style.opacity = vis ? 1 : 0;
                    });
                    var gros = (p >= .36 && p < .9) ? ease(seg(p, .36, .5)) : 0;
                    cellules.forEach(function (r) { if (!r.__c) return; var c = gros > .5 ? r.__b : r.__c; r.setAttribute('fill', 'rgb(' + c.join(',') + ')'); });
                    grille.style.opacity = gros;
                    loupe.style.opacity = p < .18 ? 1 : 0;
                    lat.style.opacity = p >= .36 && p < .9 ? ease(seg(p, .4, .52)) : 0;
                    fl.style.opacity = lat.style.opacity;
                    tPile.textContent = p < .18 ? '1 image' : (p < .58 ? '33 images' : (p < .9 ? '9 images latentes' : '33 images rendues'));
                    var nb;
                    if (p < .18) nb = '1,38 million de nombres';
                    else if (p < .36) nb = '45,4 millions de nombres';
                    else if (p < .76) nb = '…compression…';
                    else if (p < .9) nb = '1,03 million de nombres (÷ 44)';
                    else nb = 'retour aux pixels';
                    tc.textContent = nb;
                    tc2.textContent = p < .18 ? '512 × 896 × 3' : (p < .36 ? '33 × 512 × 896 × 3' : (p < .9 ? '9 × 64 × 112 × 16' : 'décodeur du VAE'));
                }
            };
        }
    };

    /* ===== Les jetons et l'attention ===== */
    var CARTES = [
        ['..e..e..', '..hhhh..', '..hhhh..', 'a..bb..a', 'aabbbbaa', '...bb.t.', '...bb..t', '..l..l..', '..l..l..'],
        ['.e..e...', '.hhhh...', '.hhhh..a', '..bbb.a.', 'aabbbb..', 'a..bb.t.', '...bb.t.', '..l..l..', '..l...l.'],
        ['...e..e.', '...hhhh.', 'a..hhhh.', '.a..bb..', '..abbbba', '...bbt.a', '...bb.t.', '..l..l..', '.l...l..']
    ];
    var REF = ['........', '..e..e..', '..hhhh..', '..hhhh..', '...bb...', '..bbbb..', '..bbbbt.', '..l..lt.', '..l..l..'];
    var COUL = { e: '#e2b89a', h: '#a58d6c', b: '#8b7759', a: '#bba684', l: '#cbbfa8', t: '#6b5a45', '.': null };
    var VOISIN = { e: { e: 1, h: .55 }, h: { h: 1, e: .55, b: .35 }, b: { b: 1, a: .45, h: .35, l: .35, t: .3 }, a: { a: 1, b: .45 }, l: { l: 1, b: .35 }, t: { t: 1, b: .3 }, '.': { '.': .7 } };
    A['a-jetons-attention'] = {
        titre: 'Jetons et attention : chaque morceau d\'image consulte tous les autres',
        duree: 18,
        creer: function (scene, P, lect) {
            var W = 480, Hh = 346, c = 14;
            var svg = U.svg(scene, W, Hh, 'Trois images découpées en jetons ; un jeton choisi est relié aux jetons qui comptent pour lui.');
            var panneaux = [];
            var px = [4, 120, 236], py = 74;
            var lignes = S('g', { 'class': 'att-lignes' }, svg);
            var jetons = [];
            function panneau(carte, x, y, fond, nom, img) {
                var g = S('g', {}, svg);
                T(g, x + 4 * c, y + 9 * c + 18, nom, { 'text-anchor': 'middle', 'class': 'st st-s' });
                carte.forEach(function (ligne, j) {
                    for (var i = 0; i < 8; i++) {
                        var ch = ligne[i];
                        var r = S('rect', { x: x + i * c, y: y + j * c, width: c - 1, height: c - 1, rx: 2, fill: COUL[ch] || fond, 'class': 'jeton' }, g);
                        var jt = { r: r, ch: ch, img: img, i: i, j: j, cx: x + i * c + c / 2, cy: y + j * c + c / 2 };
                        r.addEventListener('click', function () { choisir(jt); lect.pauseVoulue = true; lect.suspendre(); lect.aller(.62); });
                        jetons.push(jt);
                    }
                });
                return g;
            }
            CARTES.forEach(function (carte, k) { panneaux.push(panneau(carte, px[k], py, '#3a2550', 'image ' + (k + 1), k)); });
            panneaux.push(panneau(REF, 362, py, '#0a0a0a', 'photo de Mickey', 'ref'));
            var mots = [['tabby', 'h'], ['stripes', 'b'], ['palace', '.'], ['dancing', 'a']];
            var motsG = S('g', {}, svg);
            mots.forEach(function (m, k) {
                var x = 40 + k * 108, y = 236;
                var g = S('g', { 'class': 'mot' }, motsG);
                S('rect', { x: x, y: y, width: 92, height: 26, rx: 13 }, g);
                T(g, x + 46, y + 18, '“' + m[0] + '”', { 'text-anchor': 'middle', 'class': 'st st-s' });
                jetons.push({ mot: true, ch: m[1], cx: x + 46, cy: y + 13, r: g });
            });
            T(svg, 240, 282, 'texte de la consigne (lu par attention croisée)', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var cpt = T(svg, 240, 314, '', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var cpt2 = T(svg, 240, 336, '', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var choisi = jetons.filter(function (j) { return j.img === 1 && j.ch === 'e'; })[0];
            var nomPart = { e: 'une oreille', h: 'la tête', b: 'le corps', a: 'une patte avant', l: 'une patte arrière', t: 'la queue', '.': 'le décor' };
            var liens = [];
            function choisir(j) {
                choisi = j;
                while (lignes.firstChild) lignes.removeChild(lignes.firstChild);
                liens = [];
                jetons.forEach(function (o) {
                    if (o === j) return;
                    var w = (VOISIN[j.ch] || {})[o.ch] || 0;
                    if (o.mot) w = w ? .9 : 0;
                    else if (o.img !== 'ref' && j.img !== 'ref' && o.img !== j.img) w *= (Math.abs(o.img - j.img) === 1 ? .95 : .75);
                    if (j.ch === '.' && !o.mot) w *= (Math.abs(o.i - j.i) + Math.abs(o.j - j.j) < 4 ? 1 : .3);
                    if (w < .3) return;
                    var dx = o.cx - j.cx, dy = o.cy - j.cy, dist = Math.sqrt(dx * dx + dy * dy);
                    var cy = o.mot ? (j.cy + o.cy) / 2 : Math.min(j.cy, o.cy) - 12 - dist * .22;
                    var l = S('path', { d: 'M' + j.cx + ',' + j.cy + ' Q' + ((j.cx + o.cx) / 2) + ',' + Math.max(4, cy) + ' ' + o.cx + ',' + o.cy, fill: 'none', 'stroke-width': (w * 2.6).toFixed(2), 'class': o.mot ? 'lien-texte' : 'lien' }, lignes);
                    liens.push({ l: l, w: w, mot: !!o.mot, ref: o.img === 'ref' });
                });
                jetons.forEach(function (o) { if (o.r && o.r.classList) o.r.classList.toggle('choisi', o === j); });
                choisi.nom = nomPart[j.ch] + (j.img === 'ref' ? ' (photo)' : ' (image ' + (j.img + 1) + ')');
            }
            choisir(choisi);
            return {
                phases: [
                    { a: 0, t: '<b>Des jetons</b> : le modèle découpe sa maquette en petits carrés, les jetons, qu\'il traite comme les mots d\'une phrase. Ici, trois images d\'un même morceau et la photo de Mickey.' },
                    { a: .2, t: '<b>L\'attention</b> : un jeton, ici une oreille, « regarde » tous les autres et pèse leur importance pour lui.' },
                    { a: .42, t: 'Il retient surtout l\'autre oreille, <b>la même oreille dans les images voisines</b> (d\'où un mouvement cohérent, sans scintillement) et <b>les oreilles de la photo de Mickey</b> (d\'où la ressemblance).' },
                    { a: .62, t: '<b>Il relit aussi le texte</b>, par une attention dite « croisée ». Touchez un autre jeton pour voir ses liens.' },
                    { a: .8, t: '<b>Tous les jetons font cela en même temps</b>, dans chacun des 40 blocs du modèle, à chaque pas. 16 128 jetons rien que pour la vidéo d\'une fenêtre, soit environ 260 millions de paires : c\'est ce qui rend le calcul si lourd.' }
                ],
                rendre: function (p) {
                    var a = seg(p, .2, .42), b = seg(p, .42, .6), cT = seg(p, .62, .75), d = seg(p, .8, 1);
                    liens.forEach(function (L, k) {
                        var vis = L.mot ? cT : (L.ref ? b : (k % 3 === 0 ? a : Math.max(a * .6, b)));
                        L.l.style.opacity = (vis * (.35 + .65 * L.w)).toFixed(3);
                    });
                    motsG.style.opacity = p >= .55 ? 1 : .35;
                    svg.classList.toggle('tout-attention', d > 0);
                    var n = Math.round(16128 * ease(d));
                    cpt.textContent = d > 0 ? n.toLocaleString('fr-FR') + ' jetons' : 'Jeton choisi : ' + choisi.nom;
                    cpt2.textContent = d > 0 ? 'chacun consulte tous les autres : ≈ 260 millions de paires' : 'touchez un carré pour en choisir un autre';
                }
            };
        }
    };
})();
