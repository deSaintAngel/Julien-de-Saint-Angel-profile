/* Generated from ria-anim-3.js by build_en.py (English version) — do not edit by hand. */
/* Réalisations IA — animations, lot 3 : les outils autour du modèle (détourage, suivi, profondeur,
   retouche automatique, médiane, repeinte par zones, recollage, couleur Lab, interpolation,
   agrandissement, cadre de travail). */
(function () {
    'use strict';
    var A = window.RIA_ANIMS, U = window.RIA_U, S = U.S, T = U.T, seg = U.seg, ease = U.ease;
    function clip(parent, x, y, w, h, rx) {
        var id = 'k' + Math.floor(Math.random() * 1e9);
        var cp = S('clipPath', { id: id }, parent); S('rect', { x: x, y: y, width: w, height: h, rx: rx || 6 }, cp);
        return S('g', { 'clip-path': 'url(#' + id + ')' }, parent);
    }
    function cadre(parent, x, y, w, h, cls) { return S('rect', { x: x, y: y, width: w, height: h, rx: 6, fill: 'none', 'class': cls || 'cadre' }, parent); }

    /* ===== Détourage et suivi ===== */
    A['a-masque-suivi'] = {
        titre: 'Cutting out and tracking the character, frame by frame',
        duree: 20,
        creer: function (scene, P) {
            var W = 480, Hh = 320;
            var svg = U.svg(scene, W, Hh, 'A cat located by a box, cut out from a few points, then tracked from frame to frame.');
            var fx = 14, fy = 30, fw = 200, fh = 250;
            T(svg, fx, 20, 'Source video', { 'class': 'st st-b' });
            var gi = clip(svg, fx, fy, fw, fh, 8);
            U.decor(gi, 'nuit', fx, fy, fw, fh);
            var src = U.chat(gi, { robe: P.robe || 'blanc', x: fx + fw / 2, y: fy + fh - 12, s: 1.85 });
            var msk = U.chat(gi, { robe: 'masque', x: fx + fw / 2, y: fy + fh - 12, s: 1.85 });
            cadre(svg, fx, fy, fw, fh);
            var boiteOwl = S('g', {}, svg);
            var bo = S('rect', { 'class': 'owl', rx: 4 }, boiteOwl);
            var bt = T(boiteOwl, 0, 0, '“a cat” · OWLv2', { 'class': 'st st-xs st-vert' });
            var pts = S('g', {}, svg);
            var plus = [[0, -150], [0, -80], [-22, -110], [20, -40]], moins = [[-80, -60], [80, -180], [75, -30]];
            var ptEls = plus.map(function (q) { return S('circle', { r: 6, 'class': 'pt-plus' }, pts); }).concat(moins.map(function (q) { return S('circle', { r: 6, 'class': 'pt-moins' }, pts); }));
            // Mémoire et masques produits
            T(svg, 236, 20, 'SAM 2.1 memory', { 'class': 'st st-b' });
            var mem = [], sorties = [];
            for (var i = 0; i < 4; i++) {
                var mx = 236 + i * 58, my = 30;
                var g = S('g', {}, svg);
                var gg = clip(g, mx, my, 52, 66, 4);
                U.decor(gg, 'blanc', mx, my, 52, 66);
                var c = U.chat(gg, { robe: 'masque', x: mx + 26, y: my + 62, s: .5 });
                cadre(g, mx, my, 52, 66);
                mem.push({ g: g, c: c });
            }
            T(svg, 236, 132, 'One mask per frame', { 'class': 'st st-b' });
            for (i = 0; i < 4; i++) {
                var sx = 236 + i * 58, sy = 142;
                var g2 = S('g', {}, svg);
                var gg2 = clip(g2, sx, sy, 52, 88, 4);
                U.decor(gg2, 'blanc', sx, sy, 52, 88);
                var c2 = U.chat(gg2, { robe: 'masque', x: sx + 26, y: sy + 84, s: .68 });
                c2.poser(i * .22);
                cadre(g2, sx, sy, 52, 88);
                sorties.push(g2);
            }
            var tN = T(svg, 236, 262, '', { 'class': 'st st-s' });
            return {
                phases: [
                    { a: 0, t: '<b>Finding</b>: an “open-vocabulary” detector, <b>OWLv2</b>, draws a box around the object described in words, here “a cat”.' },
                    { a: .16, t: '<b>Pointing out</b>: a few points are enough for <b>SAM 2.1</b>: green points on the character, red points on what is not part of it.' },
                    { a: .32, t: '<b>Cutting out</b>: SAM 2.1 computes the exact silhouette, pixel by pixel. This is the <b>mask</b>: solid on the character, empty elsewhere.' },
                    { a: .48, t: '<b>Tracking</b>: frame after frame, SAM 2.1 finds the silhouette again by consulting a <b>memory</b> of recent frames and annotated frames, even when the character moves or changes shape.' },
                    { a: .78, t: '<b>Result</b>: one mask per frame, checked by eye on contact sheets, especially at the end of the shot, where a subject jumping close to the camera can be lost.' }
                ],
                rendre: function (p) {
                    var t = p < .48 ? .05 : .05 + (p - .48) * 4.2;
                    src.poser(t); msk.poser(t);
                    var o = seg(p, .02, .12);
                    boiteOwl.style.opacity = p < .48 ? o : .4;
                    var bb = { x: fx + fw / 2 - 66, y: fy + 18, w: 132, h: fh - 26 };
                    bo.setAttribute('x', bb.x); bo.setAttribute('y', bb.y); bo.setAttribute('width', bb.w); bo.setAttribute('height', bb.h);
                    bt.setAttribute('x', bb.x + 4); bt.setAttribute('y', bb.y - 5);
                    var pp = seg(p, .16, .3);
                    ptEls.forEach(function (e, i) {
                        var q = i < plus.length ? plus[i] : moins[i - plus.length];
                        e.setAttribute('cx', fx + fw / 2 + q[0]); e.setAttribute('cy', fy + fh - 12 + q[1]);
                        e.style.opacity = p < .48 ? U.clamp(pp * ptEls.length - i, 0, 1) : 0;
                    });
                    msk.g.style.opacity = (p >= .32 ? .72 * ease(seg(p, .32, .42)) : 0);
                    var m = seg(p, .48, .78);
                    mem.forEach(function (x, i) { x.g.style.opacity = m > i * .2 ? 1 : .15; x.c.poser(t - (4 - i) * .12); });
                    sorties.forEach(function (g, i) { g.style.opacity = p >= .78 ? 1 : (m > i * .25 ? .9 : .12); });
                    tN.textContent = p >= .48 ? 'frame ' + (1 + Math.floor(m * 60)) + ' tracked' : '';
                }
            };
        }
    };

    /* ===== Profondeur et ControlNet ===== */
    function piece(g, x, y, w, h, c, vp) {
        var bx = x + w * .3, by = y + h * .28, bw = w * .4, bh = h * .4;
        var poly = function (pts, f) { return S('polygon', { points: pts.map(function (q) { return q.join(','); }).join(' '), fill: f }, g); };
        poly([[x, y], [x + w, y], [bx + bw, by], [bx, by]], c.plafond);
        poly([[x, y + h], [x + w, y + h], [bx + bw, by + bh], [bx, by + bh]], c.sol);
        poly([[x, y], [bx, by], [bx, by + bh], [x, y + h]], c.gauche);
        poly([[x + w, y], [bx + bw, by], [bx + bw, by + bh], [x + w, y + h]], c.droite);
        S('rect', { x: bx, y: by, width: bw, height: bh, fill: c.fond }, g);
        return { bx: bx, by: by, bw: bw, bh: bh };
    }
    A['a-profondeur-controlnet'] = {
        titre: 'Keeping the geometry of a place: depth and ControlNet',
        duree: 16,
        creer: function (scene, P) {
            var W = 480, Hh = 250, w = 140, h = 170, y = 40;
            var svg = U.svg(scene, W, Hh, 'A corridor, its depth map, then a living room drawn with the same perspective.');
            var defs = S('defs', {}, svg);
            function grad(id, a, b, dir) { var lg = S('linearGradient', { id: id, x1: dir[0], y1: dir[1], x2: dir[2], y2: dir[3] }, defs); S('stop', { offset: 0, 'stop-color': a }, lg); S('stop', { offset: 1, 'stop-color': b }, lg); return 'url(#' + id + ')'; }
            var gid = 'pr' + Math.floor(Math.random() * 1e6);
            var pan = [];
            var x1 = 10, x2 = 170, x3 = 330;
            var g1 = S('g', {}, svg); var c1 = clip(g1, x1, y, w, h);
            piece(c1, x1, y, w, h, { plafond: '#5d6068', sol: '#4a4d55', gauche: '#6c6f78', droite: '#62656e', fond: '#3a3d45' });
            cadre(g1, x1, y, w, h); T(g1, x1 + w / 2, 26, 'Starting place', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var g2 = S('g', {}, svg); var c2 = clip(g2, x2, y, w, h);
            piece(c2, x2, y, w, h, {
                plafond: grad(gid + 'a', '#e6e6e6', '#2a2a2a', [0, 0, 0, 1]), sol: grad(gid + 'b', '#2a2a2a', '#ffffff', [0, 0, 0, 1]),
                gauche: grad(gid + 'c', '#ffffff', '#2a2a2a', [0, 0, 1, 0]), droite: grad(gid + 'd', '#2a2a2a', '#ffffff', [0, 0, 1, 0]), fond: '#111'
            });
            cadre(g2, x2, y, w, h); T(g2, x2 + w / 2, 26, 'Depth map', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var g3 = S('g', {}, svg); var c3 = clip(g3, x3, y, w, h);
            var b3 = piece(c3, x3, y, w, h, { plafond: '#4a3426', sol: '#6b4a2e', gauche: '#8a5a3a', droite: '#7a4f33', fond: '#5c3c28' });
            S('rect', { x: b3.bx + 8, y: b3.by + 10, width: 22, height: 26, fill: 'rgba(255,230,170,.6)' }, c3);
            S('rect', { x: b3.bx + b3.bw - 40, y: b3.by + b3.bh - 22, width: 34, height: 16, rx: 3, fill: '#a33b3b' }, c3);
            S('circle', { cx: x3 + 20, cy: y + 30, r: 7, fill: '#ffd98a' }, c3);
            cadre(g3, x3, y, w, h); T(g3, x3 + w / 2, 26, 'New place', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var f1 = U.fleche(svg, x1 + w + 2, y + h / 2, x2 - 3, y + h / 2), f2 = U.fleche(svg, x2 + w + 2, y + h / 2, x3 - 3, y + h / 2);
            var t1 = T(svg, x1 + w / 2, y + h + 22, '', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var t2 = T(svg, x2 + w / 2, y + h + 22, 'near = light · far = dark', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var t3 = T(svg, x3 + w / 2, y + h + 22, 'same perspective', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' });
            pan = [g1, g2, g3];
            return {
                phases: [
                    { a: 0, t: '<b>The starting place</b>: its perspective (walls, floor, vanishing point) must be kept, because the character moves within it.' },
                    { a: .25, t: '<b>Depth Anything V2</b> estimates, for each pixel, its distance from the camera: this is the <b>depth map</b>, light in front, dark at the back.' },
                    { a: .55, t: '<b>A ControlNet</b> imposes this map on an image model, guided by a text (“a living room…”): it draws a completely different place, but with exactly the same geometry.' }
                ],
                rendre: function (p) {
                    pan[1].style.opacity = p >= .25 ? ease(seg(p, .25, .4)) : .12; f1.style.opacity = pan[1].style.opacity;
                    pan[2].style.opacity = p >= .55 ? ease(seg(p, .55, .7)) : .12; f2.style.opacity = pan[2].style.opacity;
                    t1.textContent = P.depart || 'e.g. a hallway';
                }
            };
        }
    };

    /* ===== Retouche automatique (inpainting) ===== */
    A['a-inpainting'] = {
        titre: 'Erasing an overlay: automatic retouching',
        duree: 16,
        creer: function (scene, P, lect) {
            var w = 240, h = 427;
            var cv = U.H('canvas', { width: w, height: h, 'class': 'cv-vertical', role: 'img', 'aria-label': 'Icons overlaid on an image are located, then erased.' }, scene);
            var ctx = cv.getContext('2d');
            var pret = false, orig, interf, rempli, couche, nCouches = 1, masque;
            function dessinerInterface(c) {
                c.save();
                c.fillStyle = 'rgba(255,255,255,.95)'; c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3;
                // icônes à droite
                c.beginPath(); c.moveTo(212, 250); c.bezierCurveTo(200, 238, 196, 252, 212, 264); c.bezierCurveTo(228, 252, 224, 238, 212, 250); c.fill();
                c.beginPath(); c.arc(212, 292, 10, 0, Math.PI * 2); c.stroke();
                c.beginPath(); c.moveTo(203, 326); c.lineTo(222, 318); c.lineTo(214, 336); c.closePath(); c.fill();
                c.font = 'bold 13px Roboto, sans-serif'; c.fillText('@account', 12, 372);
                c.font = '11px Roboto, sans-serif'; c.fillText('AI content · #cat #dance', 12, 390);
                c.restore();
            }
            U.chargerImage(P.image || 'assets/video/realisations/resto.jpg', function (im) {
                var c = document.createElement('canvas'); c.width = w; c.height = h;
                var x = c.getContext('2d');
                var r = Math.max(w / im.width, h / im.height), iw = im.width * r, ih = im.height * r;
                x.drawImage(im, (w - iw) / 2, (h - ih) / 2, iw, ih);
                orig = x.getImageData(0, 0, w, h);
                dessinerInterface(x);
                interf = x.getImageData(0, 0, w, h);
                // masque = pixels modifiés par l'interface, élargi de 3 px
                masque = new Uint8Array(w * h);
                for (var i = 0; i < w * h; i++) {
                    var d = Math.abs(interf.data[i * 4] - orig.data[i * 4]) + Math.abs(interf.data[i * 4 + 1] - orig.data[i * 4 + 1]) + Math.abs(interf.data[i * 4 + 2] - orig.data[i * 4 + 2]);
                    if (d > 30) masque[i] = 1;
                }
                for (var it = 0; it < 3; it++) {
                    var m2 = masque.slice();
                    for (var yy = 1; yy < h - 1; yy++) for (var xx = 1; xx < w - 1; xx++) { var k = yy * w + xx; if (!masque[k] && (masque[k - 1] || masque[k + 1] || masque[k - w] || masque[k + w])) m2[k] = 1; }
                    masque = m2;
                }
                // remplissage de proche en proche depuis les bords
                rempli = new Float32Array(w * h * 3); couche = new Int16Array(w * h);
                var connu = new Uint8Array(w * h);
                for (i = 0; i < w * h; i++) { connu[i] = masque[i] ? 0 : 1; rempli[i * 3] = interf.data[i * 4]; rempli[i * 3 + 1] = interf.data[i * 4 + 1]; rempli[i * 3 + 2] = interf.data[i * 4 + 2]; }
                var tour = 0, reste = true;
                while (reste && tour < 200) {
                    tour++; reste = false;
                    var nouv = [];
                    for (yy = 0; yy < h; yy++) for (xx = 0; xx < w; xx++) {
                        k = yy * w + xx; if (connu[k]) continue;
                        reste = true;
                        var s = [0, 0, 0], n = 0;
                        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
                            var X = xx + dx, Y = yy + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
                            var q = Y * w + X; if (!connu[q]) continue;
                            s[0] += rempli[q * 3]; s[1] += rempli[q * 3 + 1]; s[2] += rempli[q * 3 + 2]; n++;
                        }
                        if (n) nouv.push([k, s[0] / n, s[1] / n, s[2] / n]);
                    }
                    nouv.forEach(function (v) { rempli[v[0] * 3] = v[1]; rempli[v[0] * 3 + 1] = v[2]; rempli[v[0] * 3 + 2] = v[3]; connu[v[0]] = 1; couche[v[0]] = tour; });
                }
                nCouches = tour;
                pret = true; lect.redessiner();
            });
            var dernierEtat = '';
            return {
                phases: [
                    { a: 0, t: '<b>The image carries an overlay</b>: icons, account name, hashtags from the app the video comes from. The model would copy it.' },
                    { a: .2, t: '<b>Locating the area</b>: the pixels that never move from one end of the video to the other are the interface; a few rectangles marked by hand complete it. The area is slightly enlarged to cover the shadows.' },
                    { a: .42, t: '<b>Rebuilding</b>: the area is filled in little by little from the neighbouring pixels, from its edges inwards (an illustration of the principle; in the studio, OpenCV\'s Telea method).' },
                    { a: .8, t: '<b>Result</b>: the overlay has disappeared. On a plain background, this is invisible; on an object (a cake, fur), the rebuilt area can look wrong and call for another solution.' }
                ],
                rendre: function (p) {
                    if (!pret) return;
                    var etat = p < .2 ? 'a' : (p < .42 ? 'b' : 'c' + Math.round(seg(p, .42, .78) * nCouches));
                    if (etat === dernierEtat) return; dernierEtat = etat;
                    var img = ctx.createImageData(w, h), d = img.data;
                    var lim = seg(p, .42, .78) * nCouches;
                    for (var i = 0; i < w * h; i++) {
                        var m = masque[i];
                        if (p < .2 || !m) { d[i * 4] = interf.data[i * 4]; d[i * 4 + 1] = interf.data[i * 4 + 1]; d[i * 4 + 2] = interf.data[i * 4 + 2]; }
                        else if (p < .42 || couche[i] > lim) { d[i * 4] = 230; d[i * 4 + 1] = 40; d[i * 4 + 2] = 60; }
                        else { d[i * 4] = rempli[i * 3]; d[i * 4 + 1] = rempli[i * 3 + 1]; d[i * 4 + 2] = rempli[i * 3 + 2]; }
                        d[i * 4 + 3] = 255;
                    }
                    ctx.putImageData(img, 0, 0);
                }
            };
        }
    };

    /* ===== Décor vide par médiane ===== */
    A['a-mediane-plaque'] = {
        titre: 'Getting the empty background: the median, pixel by pixel',
        duree: 16,
        creer: function (scene, P) {
            var W = 480, Hh = 290, n = 5, fw = 80, fh = 100;
            var svg = U.svg(scene, W, Hh, 'Five frames from a fixed camera; the median of each pixel erases whatever moves.');
            var pos = [.12, .55, .88, .25, .85];
            var cadres = [], px = .55, py = .42;
            function fondScene(g, x, y, w, h) {
                U.decor(g, 'resto', x, y, w, h);
                S('rect', { x: x + w * .1, y: y + h * .6, width: w * .8, height: h * .08, fill: '#c9b8e6' }, g);
                S('circle', { cx: x + w * .7, cy: y + h * .25, r: w * .07, fill: '#ffd98a' }, g);
            }
            for (var i = 0; i < n; i++) {
                var x = 10 + i * 92, y = 30, g = S('g', {}, svg), gi = clip(g, x, y, fw, fh);
                fondScene(gi, x, y, fw, fh);
                var c = U.chat(gi, { robe: P.robe || 'roux', x: x + fw * pos[i], y: y + fh - 4, s: .55 }); c.poser(i * .2);
                cadre(g, x, y, fw, fh);
                var mire = S('circle', { cx: x + fw * px, cy: y + fh * py, r: 5, fill: 'none', stroke: '#ffc46b', 'stroke-width': 2, 'class': 'mire' }, g);
                cadres.push({ g: g, mire: mire, x: x });
            }
            T(svg, 10, 20, 'Fixed camera: background still, characters moving', { 'class': 'st st-b' });
            // valeurs du pixel visé
            var vals = ['#3b1f4d', '#e08b3c', '#3b1f4d', '#3a1e4c', '#3c204e'];
            var gv = S('g', {}, svg), carres = [];
            T(gv, 10, 162, 'The same pixel in the 5 frames:', { 'class': 'st st-s' });
            vals.forEach(function (v, i) { carres.push(S('rect', { x: 10 + i * 34, y: 172, width: 28, height: 28, rx: 4, fill: v, stroke: '#9fdcff' }, gv)); });
            var tri = [0, 2, 3, 4, 1];
            var gm = S('g', {}, svg);
            T(gm, 10, 218, 'sorted from darkest to lightest:', { 'class': 'st st-s' }); T(gm, 10 + 2 * 34 + 14, 276, 'median', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' });
            var ent = S('rect', { width: 34, height: 34, rx: 6, fill: 'none', stroke: '#ffc46b', 'stroke-width': 3 }, gm);
            var gr = S('g', {}, svg), xr = 300, yr = 150;
            var gri = clip(gr, xr, yr, 120, 128, 8);
            fondScene(gri, xr, yr, 120, 128);
            cadre(gr, xr, yr, 120, 128, 'cadre cadre-sortie');
            T(gr, xr + 60, yr - 8, 'Empty background (“plate”)', { 'text-anchor': 'middle', 'class': 'st st-b st-vert' });
            return {
                phases: [
                    { a: 0, t: '<b>The camera is fixed</b>: from one frame to the next, the background stays in the same place; only the characters move.' },
                    { a: .25, t: '<b>For a given pixel</b>, its colour is looked at in every frame. Most of the time, it shows the background; now and then, a character passes in front.' },
                    { a: .5, t: '<b>The median</b>: these colours are sorted and the middle one is kept. The character\'s passages, in the minority, are discarded.' },
                    { a: .75, t: '<b>Pixel by pixel</b>, this gives the empty background, the <b>clean plate</b>. What never moves (a part that is always hidden) has to be rebuilt in another way.' }
                ],
                rendre: function (p) {
                    cadres.forEach(function (c, i) { c.mire.style.opacity = p >= .25 ? 1 : 0; });
                    gv.style.opacity = p >= .25 ? 1 : .1;
                    var t = ease(seg(p, .5, .65));
                    carres.forEach(function (r, i) { var cible = tri.indexOf(i); r.setAttribute('x', 10 + U.lerp(i, cible, t) * 34); r.setAttribute('y', 172 + (t > 0 ? 54 * t : 0)); });
                    ent.setAttribute('x', 10 + 2 * 34 - 3); ent.setAttribute('y', 172 + 54 - 3);
                    gm.style.opacity = p >= .5 ? t : 0;
                    gr.style.opacity = p >= .75 ? ease(seg(p, .75, .88)) : .1;
                }
            };
        }
    };

    /* ===== Repeindre par zones (carte de force) ===== */
    A['a-carte-force'] = {
        titre: 'Repainting a background by zones, each with its own strength',
        duree: 14,
        creer: function (scene, P) {
            var W = 480, Hh = 230, w = 140, h = 170, y = 30;
            var svg = U.svg(scene, W, Hh, 'A background, a grey map that sets the repainting strength, and the repainted background.');
            var zones = [
                { d: [0, 0, 1, .55], av: '#3a3550', ap: '#2b0f3a', f: 1, nom: 'mur' },
                { d: [0, .55, 1, .1], av: '#6a6480', ap: '#ff5fd2', f: .6, nom: 'neon' },
                { d: [0, .65, 1, .35], av: '#4a4560', ap: '#24163a', f: .3, nom: 'table' },
                { d: [.35, .62, .3, .08], av: '#e8e2d8', ap: '#e8e2d8', f: 0, nom: 'assiette' }
            ];
            function dessiner(x, mode) {
                var g = S('g', {}, svg), gi = clip(g, x, y, w, h), els = [];
                zones.forEach(function (z) {
                    var col = mode === 'avant' ? z.av : (mode === 'carte' ? 'rgb(' + Math.round(255 * z.f) + ',' + Math.round(255 * z.f) + ',' + Math.round(255 * z.f) + ')' : z.av);
                    els.push(S('rect', { x: x + z.d[0] * w, y: y + z.d[1] * h, width: z.d[2] * w, height: z.d[3] * h, fill: col }, gi));
                });
                cadre(g, x, y, w, h);
                return { g: g, els: els };
            }
            var a = dessiner(10, 'avant'), b = dessiner(170, 'carte'), c = dessiner(330, 'apres');
            T(svg, 80, 20, 'Original background', { 'text-anchor': 'middle', 'class': 'st st-b' });
            T(svg, 240, 20, 'Strength map', { 'text-anchor': 'middle', 'class': 'st st-b' });
            T(svg, 400, 20, 'Repainted background', { 'text-anchor': 'middle', 'class': 'st st-b' });
            T(svg, 240, y + h + 20, 'white = repaint strongly · black = keep', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            U.fleche(svg, 152, y + h / 2, 168, y + h / 2); U.fleche(svg, 312, y + h / 2, 328, y + h / 2);
            function mix(c1, c2, t) {
                var a = [1, 3, 5].map(function (i) { return parseInt(c1.substr(i, 2), 16); }), b2 = [1, 3, 5].map(function (i) { return parseInt(c2.substr(i, 2), 16); });
                return 'rgb(' + a.map(function (v, i) { return Math.round(U.lerp(v, b2[i], t)); }).join(',') + ')';
            }
            return {
                phases: [
                    { a: 0, t: '<b>The original background</b> is kept as a base: its geometry, its objects in the right place.' },
                    { a: .25, t: '<b>A grey map</b> sets, zone by zone, the strength of the repainting: strong on the wall, medium on the neon, weak on the table, zero on whatever must stay as it is.' },
                    { a: .5, t: '<b>The image model repaints</b> each zone in the style requested by the text, more or less strongly according to the map (in ComfyUI: a noise mask on the latents and “differential diffusion”).' }
                ],
                rendre: function (p) {
                    b.g.style.opacity = p >= .25 ? ease(seg(p, .25, .4)) : .12;
                    var t = ease(seg(p, .5, .8));
                    c.g.style.opacity = p >= .5 ? 1 : .12;
                    zones.forEach(function (z, i) { c.els[i].setAttribute('fill', mix(z.av, z.ap, t * z.f)); });
                }
            };
        }
    };

    /* ===== Recollage ===== */
    A['a-recollage'] = {
        titre: 'Pasting the cat back into the real video',
        duree: 18,
        creer: function (scene, P) {
            var W = 480, Hh = 300, w = 140, h = 190, y = 34;
            var svg = U.svg(scene, W, Hh, 'The original frame, the render, the mask combining the two silhouettes, and the pasted-back frame.');
            var defs = S('defs', {}, svg);
            var fid = 'fe' + Math.floor(Math.random() * 1e6), mid = 'mk' + Math.floor(Math.random() * 1e6);
            var flt = S('filter', { id: fid, x: '-20%', y: '-20%', width: '140%', height: '140%' }, defs);
            var blur = S('feGaussianBlur', { stdDeviation: 0 }, flt);
            var pose = .15;
            function scenePanneau(x, robe, genre) {
                var g = S('g', {}, svg), gi = clip(g, x, y, w, h);
                U.decor(gi, genre, x, y, w, h);
                var c = U.chat(gi, { robe: robe, x: x + w / 2, y: y + h - 8, s: 1.3 }); c.poser(pose, robe === 'mickey' ? { queue: .9 } : { queue: -.4 });
                cadre(g, x, y, w, h);
                return { g: g, gi: gi };
            }
            var A1 = scenePanneau(10, P.robe || 'blanc', 'palais');
            T(svg, 80, 24, 'Original frame', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var B1 = scenePanneau(170, 'mickey', 'palais');
            T(svg, 240, 24, 'Model render', { 'text-anchor': 'middle', 'class': 'st st-b' });
            // masque
            var mk = S('mask', { id: mid, maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: Hh }, defs);
            var mg = S('g', { filter: 'url(#' + fid + ')' }, mk);
            var m1 = U.chat(mg, { robe: 'masque', x: 0, y: 0, s: 1.3 }), m2 = U.chat(mg, { robe: 'masque', x: 0, y: 0, s: 1.3 });
            [m1, m2].forEach(function (m) { m.g.querySelectorAll('*').forEach(function (e) { if (e.getAttribute('fill') && e.getAttribute('fill') !== 'none') e.setAttribute('fill', '#fff'); e.setAttribute('stroke', '#fff'); e.removeAttribute('stroke-dasharray'); e.setAttribute('stroke-width', (+(e.getAttribute('stroke-width') || 0)) + 5); }); });
            m1.poser(pose, { queue: -.4 }); m2.poser(pose, { queue: .9 });
            var grosM = S('g', {}, svg);
            var vis = clip(grosM, 330, y, w, h);
            U.decor(vis, 'nuit', 330, y, w, h);
            var u1 = U.chat(vis, { robe: 'masque', x: 400, y: y + h - 8, s: 1.3 }); u1.poser(pose, { queue: -.4 });
            var u2 = U.chat(vis, { robe: 'masque', x: 400, y: y + h - 8, s: 1.3 }); u2.poser(pose, { queue: .9 });
            var c1 = U.chat(vis, { robe: 'contour', x: 400, y: y + h - 8, s: 1.3 }); c1.poser(pose, { queue: -.4 });
            cadre(grosM, 330, y, w, h);
            var tM = T(svg, 400, 24, 'Mask', { 'text-anchor': 'middle', 'class': 'st st-b' });
            // Résultat (même place que le masque)
            var res = S('g', {}, svg);
            var ri = clip(res, 330, y, w, h);
            U.decor(ri, 'palais', 330, y, w, h);
            var co = U.chat(ri, { robe: P.robe || 'blanc', x: 400, y: y + h - 8, s: 1.3 }); co.poser(pose, { queue: -.4 });
            var colle = S('g', { mask: 'url(#' + mid + ')' }, ri);
            U.decor(colle, 'palais', 330, y, w, h);
            var cm = U.chat(colle, { robe: 'mickey', x: 400, y: y + h - 8, s: 1.3 }); cm.poser(pose, { queue: .9 });
            m1.placer(400, y + h - 8, 1.3); m2.placer(400, y + h - 8, 1.3);
            cadre(res, 330, y, w, h, 'cadre cadre-sortie');
            var tL = T(svg, 240, y + h + 26, '', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var tL2 = T(svg, 240, y + h + 46, '', { 'text-anchor': 'middle', 'class': 'st st-s' });
            return {
                phases: [
                    { a: 0, t: '<b>Two frames</b>: the original frame, at full resolution, and the model\'s render, which redraws the whole picture, background included.' },
                    { a: .2, t: '<b>Two silhouettes</b>: that of the original character and that of the generated cat, whose tail and ears stick out. The mask is their <b>union</b>.' },
                    { a: .45, t: '<b>Enlarging and softening</b>: the mask is enlarged by a few pixels and its edge is made gradual, so that no seam shows.' },
                    { a: .65, t: '<b>Pasting back</b>: only what is inside the mask comes from the render; everything else is the original frame. The background, untouched, can neither flicker nor drift.' }
                ],
                rendre: function (p) {
                    var a = seg(p, .2, .35), b = seg(p, .45, .6), c = seg(p, .65, .8);
                    grosM.style.opacity = p < .65 ? (p >= .2 ? 1 : .15) : 1 - c;
                    u1.g.style.opacity = a; u2.g.style.opacity = a * .85; c1.g.style.opacity = 1 - a;
                    blur.setAttribute('stdDeviation', (2.5 * b).toFixed(2));
                    vis.querySelectorAll('.chat').forEach(function (e, i) { if (i < 2) e.setAttribute('filter', b > 0 ? 'url(#' + fid + ')' : ''); });
                    res.style.opacity = c;
                    tM.textContent = p >= .65 ? 'Pasted-back frame' : 'Mask';
                    tL.textContent = p >= .45 && p < .65 ? 'enlarged union, softened edge' : (p >= .65 ? 'only the cat is invented' : '');
                    tL2.textContent = p >= .65 ? 'original background untouched' : '';
                }
            };
        }
    };

    /* ===== Couleur Lab ===== */
    A['a-lab'] = {
        titre: 'Matching the fur colour to the photo: the Lab space',
        duree: 18,
        creer: function (scene, P) {
            var W = 480, Hh = 306;
            var svg = U.svg(scene, W, Hh, 'Two lightness curves, that of the rendered cat and that of the photo, matched to each other.');
            // axes Lab
            var ax = S('g', {}, svg);
            var defs = S('defs', {}, svg), gid = 'lb' + Math.floor(Math.random() * 1e6);
            [['L', '#000', '#fff'], ['a', '#2e9e5b', '#d13b4b'], ['b', '#3b5bd1', '#e8d23b']].forEach(function (q, i) {
                var lg = S('linearGradient', { id: gid + i, x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
                S('stop', { offset: 0, 'stop-color': q[1] }, lg); S('stop', { offset: 1, 'stop-color': q[2] }, lg);
                S('rect', { x: 40, y: 40 + i * 34, width: 150, height: 16, rx: 8, fill: 'url(#' + gid + i + ')' }, ax);
                T(ax, 30, 53 + i * 34, q[0], { 'text-anchor': 'end', 'class': 'st st-b' });
            });
            T(ax, 40, 26, 'A colour = 3 numbers', { 'class': 'st st-b' });
            T(ax, 200, 53, 'lightness', { 'class': 'st st-xs' }); T(ax, 200, 87, 'green ↔ red', { 'class': 'st st-xs' }); T(ax, 200, 121, 'blue ↔ yellow', { 'class': 'st st-xs' });
            var curs = [0, 1, 2].map(function (i) { return S('circle', { cy: 48 + i * 34, r: 7, fill: 'none', stroke: '#fff', 'stroke-width': 2.5 }, ax); });
            // histogrammes
            var x0 = 30, x1 = 290, yb = 282, hh = 82;
            S('line', { x1: x0, y1: yb, x2: x1, y2: yb, 'class': 'axe' }, svg);
            T(svg, x0, yb + 18, 'dark', { 'class': 'st st-xs' }); T(svg, x1, yb + 18, 'light', { 'text-anchor': 'end', 'class': 'st st-xs' });
            T(svg, x0, 150, 'Lightness of the cat\'s pixels', { 'class': 'st st-b' });
            function courbe(m, s) {
                var pts = [];
                for (var i = 0; i <= 60; i++) { var t = i / 60, v = Math.exp(-Math.pow((t - m) / s, 2) / 2) + .35 * Math.exp(-Math.pow((t - m - .28) / (s * .7), 2) / 2); pts.push([x0 + (x1 - x0) * t, yb - hh * v / 1.15]); }
                return pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ');
            }
            var cPhoto = S('polyline', { points: courbe(.38, .1), 'class': 'hist hist-photo' }, svg);
            var cRendu = S('polyline', { 'class': 'hist hist-rendu' }, svg);
            var marques = S('g', {}, svg);
            var pct = [.05, .3, .5, .7];
            function quant(m, s, q) { return m + s * [-1.645, -.524, 0, .524][pct.indexOf(q)] * 1.05; }
            var mk = pct.map(function (q) { var g = S('g', {}, marques); return { g: g, l1: S('line', { 'class': 'pct-rendu' }, g), l2: S('line', { 'class': 'pct-photo' }, g), a: U.fleche(g, 0, 0, 1, 1, 'fleche fleche-or'), t: T(g, 0, 0, Math.round(q * 100) + '%', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' }) }; });
            var leg1 = T(svg, 300, 186, '— rendered cat', { 'class': 'st st-s st-cyan' });
            var leg2 = T(svg, 300, 206, '— photo of Mickey', { 'class': 'st st-s st-vert' });
            // chat
            var gc = S('g', {}, svg), gci = clip(gc, 360, 214, 100, 80, 8);
            U.decor(gci, 'scene', 360, 214, 100, 80);
            var ca = U.chat(gci, { robe: 'argent', x: 410, y: 292, s: .78 }), cb = U.chat(gci, { robe: 'mickey', x: 410, y: 292, s: .78 });
            ca.poser(.2, { bascule: 0 }); cb.poser(.2, { bascule: 0 });
            return {
                phases: [
                    { a: 0, t: '<b>The Lab space</b> describes a colour as the eye perceives it: its <b>lightness</b> (L), its position on a <b>green-red</b> axis (a) and on a <b>blue-yellow</b> axis (b). Lightness can be corrected without touching the hue.' },
                    { a: .25, t: '<b>Comparing</b>: the pixels of the rendered cat are sorted from darkest to lightest, and so are those of the photo of Mickey. Here, the render is too light.' },
                    { a: .5, t: '<b>Matching</b>: the two sorted lists are made to correspond at a few points (at 5, 30, 50 and 70% of the list), then all the cat\'s pixels are shifted accordingly.' },
                    { a: .75, t: '<b>A single correction per window</b>, so that it does not flicker from one frame to the next. This is a classic retouch, without generative AI: it corrects colour and light, not a wrong shape.' }
                ],
                rendre: function (p) {
                    var c = .5 + .3 * Math.sin(p * 9);
                    curs[0].setAttribute('cx', 40 + 150 * U.lerp(.7, .45, ease(seg(p, .5, .7))));
                    curs[1].setAttribute('cx', 40 + 150 * .56); curs[2].setAttribute('cx', 40 + 150 * .62);
                    var t = ease(seg(p, .5, .72));
                    var m = U.lerp(.6, .38, t), s = U.lerp(.13, .1, t);
                    cRendu.setAttribute('points', courbe(m, s));
                    var vis = p >= .25 ? 1 : .15;
                    cRendu.style.opacity = vis; cPhoto.style.opacity = vis; leg1.style.opacity = vis; leg2.style.opacity = vis;
                    mk.forEach(function (q, i) {
                        var xr = x0 + (x1 - x0) * quant(.6, .13, pct[i]), xp = x0 + (x1 - x0) * quant(.38, .1, pct[i]);
                        q.l1.setAttribute('x1', xr); q.l1.setAttribute('x2', xr); q.l1.setAttribute('y1', yb); q.l1.setAttribute('y2', yb - 100);
                        q.l2.setAttribute('x1', xp); q.l2.setAttribute('x2', xp); q.l2.setAttribute('y1', yb); q.l2.setAttribute('y2', yb - 100);
                        var lg = q.a.querySelector('line'), pg = q.a.querySelector('polygon');
                        lg.setAttribute('x1', xr); lg.setAttribute('y1', yb - 92 + i * 6); lg.setAttribute('x2', xp + 6); lg.setAttribute('y2', yb - 92 + i * 6);
                        pg.setAttribute('points', xp + ',' + (yb - 92 + i * 6) + ' ' + (xp + 8) + ',' + (yb - 96 + i * 6) + ' ' + (xp + 8) + ',' + (yb - 88 + i * 6));
                        q.t.setAttribute('x', xp); q.t.setAttribute('y', yb - 106 - (i % 2) * 11);
                        q.g.style.opacity = p >= .42 && p < .75 ? 1 - t * .6 : 0;
                    });
                    cb.g.style.opacity = t;
                }
            };
        }
    };

    /* ===== Images intermédiaires (interpolation) ===== */
    A['a-interpolation'] = {
        titre: 'Doubling the frame rate: inventing the in-between frames',
        duree: 16,
        creer: function (scene, P, lect) {
            var W = 480, Hh = 250;
            var svg = U.svg(scene, W, Hh, 'Cat heads at 16 frames per second and the in-between frames invented between them.');
            var rapide = false;
            function tete(parent, x, y, ang, op) {
                var g = S('g', { transform: 'translate(' + x + ',' + y + ') rotate(' + ang + ')', opacity: op === undefined ? 1 : op }, parent);
                [-1, 1].forEach(function (s) { S('polygon', { points: (13 * s) + ',-5 ' + (11 * s) + ',-27 ' + (2 * s) + ',-12', fill: '#86765f', stroke: '#3b3127', 'stroke-width': 1.4 }, g); });
                S('circle', { r: 15, fill: '#86765f', stroke: '#3b3127', 'stroke-width': 1.4 }, g);
                S('circle', { cx: -5.5, cy: -1, r: 2.6, fill: '#a8b98a' }, g); S('circle', { cx: 5.5, cy: -1, r: 2.6, fill: '#a8b98a' }, g);
                S('ellipse', { cx: 0, cy: 6, rx: 6.5, ry: 4.5, fill: '#e9dfcf' }, g);
                return g;
            }
            var calc = S('g', {}, svg), inv = S('g', {}, svg);
            T(svg, 14, 24, 'Computed frames (16 per second)', { 'class': 'st st-b' });
            T(svg, 14, 150, 'With the invented frames (32 per second)', { 'class': 'st st-b' });
            function construire() {
                while (calc.firstChild) calc.removeChild(calc.firstChild);
                while (inv.firstChild) inv.removeChild(inv.firstChild);
                var angs = rapide ? [-35, 30, -30, 35] : [-8, -2, 4, 10];
                angs.forEach(function (a, i) {
                    var x = 40 + i * 120;
                    S('rect', { x: x - 30, y: 40, width: 60, height: 70, rx: 6, fill: '#1a2132', stroke: 'rgba(159,220,255,.35)' }, calc);
                    tete(calc, x, 82, a);
                    S('rect', { x: x - 30, y: 162, width: 60, height: 70, rx: 6, fill: '#1a2132', stroke: 'rgba(159,220,255,.35)' }, inv);
                    tete(inv, x, 204, a);
                    if (i < angs.length - 1) {
                        var xm = x + 60;
                        var g = S('g', { 'class': 'interm' }, inv);
                        S('rect', { x: xm - 26, y: 166, width: 52, height: 62, rx: 6, fill: '#22182c', stroke: '#ffc46b', 'stroke-dasharray': '4 3' }, g);
                        tete(g, xm, 204, a, .55); tete(g, xm, 204, angs[i + 1], .55);
                    }
                });
            }
            construire();
            var bas = U.H('div', { 'class': 'bascule' }, lect.extra);
            var b1 = U.H('button', { type: 'button', 'class': 'actif' }, bas, 'Slow movement');
            var b2 = U.H('button', { type: 'button' }, bas, 'Fast movement');
            b1.addEventListener('click', function () { rapide = false; b1.classList.add('actif'); b2.classList.remove('actif'); construire(); lect.redessiner(); });
            b2.addEventListener('click', function () { rapide = true; b2.classList.add('actif'); b1.classList.remove('actif'); construire(); lect.redessiner(); });
            return {
                phases: [
                    { a: 0, t: '<b>The video model computes 16 frames per second</b>, the frame rate it was trained at. It is a little jerky.' },
                    { a: .35, t: '<b>Interpolation</b> invents a frame between two computed frames, by estimating the movement of each area: the video goes up to 32 frames per second, smoother.' },
                    { a: .65, t: '<b>Its limit</b>: when the movement is fast (try the button), the invented frame can mix two positions, and the ears appear doubled. Depending on the video, the frame rate is therefore doubled, or the computation is done directly at the original frame rate.' }
                ],
                rendre: function (p) {
                    inv.style.opacity = p >= .35 ? 1 : .12;
                    inv.querySelectorAll('.interm').forEach(function (g) { g.style.opacity = p >= .35 ? ease(seg(p, .35, .5)) : 0; });
                }
            };
        }
    };

    /* ===== Agrandissement ===== */
    A['a-agrandissement'] = {
        titre: 'Upscaling at the end: from 512 × 896 to 1080 × 1920',
        duree: 10,
        creer: function (scene, P) {
            var boite = U.H('div', { 'class': 'agr' }, scene);
            var f1 = U.H('figure', {}, boite), f2 = U.H('figure', {}, boite);
            var c1 = U.H('canvas', { width: 180, height: 180 }, f1), c2 = U.H('canvas', { width: 180, height: 180 }, f2);
            U.H('figcaption', {}, f1, 'Enlarged without computation: big squares');
            U.H('figcaption', {}, f2, 'Lanczos: each new pixel is computed from its neighbours');
            U.chargerImage(P.image || 'assets/video/realisations/orientale.jpg', function (im) {
                var petit = document.createElement('canvas'); petit.width = 24; petit.height = 24;
                var px = petit.getContext('2d');
                var sx = im.width * .38, sy = im.height * .42, s = im.width * .2;
                px.drawImage(im, sx, sy, s, s, 0, 0, 24, 24);
                var x1 = c1.getContext('2d'); x1.imageSmoothingEnabled = false; x1.drawImage(petit, 0, 0, 180, 180);
                var x2 = c2.getContext('2d'); x2.imageSmoothingEnabled = true; x2.imageSmoothingQuality = 'high'; x2.drawImage(petit, 0, 0, 180, 180);
            });
            return {
                phases: [{ a: 0, t: 'The computation is done small (512 × 896) to fit in memory. Only at the end are the frames <b>upscaled to 1080 × 1920</b> with the classic <b>Lanczos</b> method, which computes each new pixel as a weighted average of its neighbours: the edges stay sharp, without big squares (enlarged detail of a frame from the video).' }],
                rendre: function () { }
            };
        }
    };

    /* ===== Cadre de travail ===== */
    A['a-cadre'] = {
        titre: 'A working crop that follows the subject',
        duree: 16,
        creer: function (scene, P) {
            var W = 480, Hh = 260;
            var svg = U.svg(scene, W, Hh, 'A small subject in a large image, followed by a working crop enlarged for the model.');
            var fx = 10, fy = 34, fw = 300, fh = 170;
            var gi = clip(svg, fx, fy, fw, fh, 8);
            U.decor(gi, P.decor || 'salon', fx, fy, fw, fh);
            var sujet = U.chat(gi, { robe: P.robe || 'blanc', x: 100, y: fy + fh - 10, s: .55 });
            cadre(svg, fx, fy, fw, fh);
            T(svg, fx, 24, 'Full frame', { 'class': 'st st-b' });
            var boite = S('rect', { width: 60, height: 104, rx: 4, fill: 'none', stroke: '#ffc46b', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }, svg);
            T(svg, 395, 24, 'Working crop', { 'text-anchor': 'middle', 'class': 'st st-b st-or' });
            var gz = clip(svg, 340, 34, 110, 190, 8);
            U.decor(gz, P.decor || 'salon', 340, 34, 110, 190);
            var zoom = U.chat(gz, { robe: P.robe || 'blanc', x: 395, y: 216, s: 1.55 });
            cadre(svg, 340, 34, 110, 190, 'cadre cadre-sortie');
            var tz = T(svg, 395, 246, 'at the model\'s working size', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var tp = T(svg, fx, fy + fh + 22, '', { 'class': 'st st-s' });
            return {
                phases: P.phases || [
                    { a: 0, t: '<b>The subject is small</b> in the full frame. Yet the model draws the character at roughly the size it has in the reference photo, and it does not follow details smaller than its tokens.' },
                    { a: .3, t: '<b>A working crop</b> follows the subject closely, at the right scale, frame by frame, with smoothed movement so that it does not shake.' },
                    { a: .6, t: '<b>The model computes inside this crop</b>, at its working resolution. The result is then put back in its place in the full frame (pasting back).' }
                ],
                rendre: function (p) {
                    var t = p * 3.2, x = fx + 60 + (fw - 120) * (.5 + .45 * Math.sin(p * Math.PI * 2));
                    sujet.placer(x, fy + fh - 10, .55); sujet.poser(t);
                    zoom.poser(t);
                    boite.setAttribute('x', x - 30); boite.setAttribute('y', fy + fh - 112);
                    boite.style.opacity = p >= .3 ? 1 : 0;
                    gz.style.opacity = p >= .3 ? 1 : .15;
                    tp.textContent = p < .3 ? 'the subject takes up only a small part of the frame' : '';
                }
            };
        }
    };
})();
