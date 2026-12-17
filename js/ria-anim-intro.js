/* Réalisations IA — animation de l'introduction de « Comprendre » :
   de la vidéo pilote au chat dessiné, comment Mickey reste Mickey. */
(function () {
    'use strict';
    var A = window.RIA_ANIMS, U = window.RIA_U, S = U.S, T = U.T, seg = U.seg, ease = U.ease;

    /* Robes proches de celle de Mickey : le tirage au sort d'un modèle d'image (contre-exemple). */
    var PAL = U.PALETTES || {};
    if (!PAL['ve-clair']) {
        PAL['ve-clair'] = { corps: '#a48f6c', trait: '#5a4a36', plastron: '#efe6d6', pattes: '#f4efe6', oreille: '#d6a596', rayure: '#5a4630' };
        PAL['ve-sombre'] = { corps: '#6c5843', trait: '#2b221a', plastron: '#d9cbb4', pattes: '#e8dfd0', oreille: '#b98778', rayure: '#1c1610' };
        PAL['ve-roux'] = { corps: '#a07650', trait: '#4a3320', plastron: '#ecdcc4', pattes: '#f2e8d8', oreille: '#d29a86', rayure: '#4f3219' };
    }

    function rgb(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
    function melange(a, b, t) {
        var x = rgb(a), y = rgb(b);
        return 'rgb(' + Math.round(U.lerp(x[0], y[0], t)) + ',' + Math.round(U.lerp(x[1], y[1], t)) + ',' + Math.round(U.lerp(x[2], y[2], t)) + ')';
    }
    /* Valeur par paliers : [[p, valeur], …], transitions adoucies entre deux paliers. */
    function cle(p, pts) {
        if (p <= pts[0][0]) return pts[0][1];
        for (var i = 1; i < pts.length; i++) if (p <= pts[i][0]) {
            var a = pts[i - 1], b = pts[i];
            return U.lerp(a[1], b[1], ease((p - a[0]) / ((b[0] - a[0]) || 1)));
        }
        return pts[pts.length - 1][1];
    }

    A['a-vue-ensemble'] = {
        titre: 'De la vidéo pilote au chat dessiné : comment Mickey reste Mickey',
        large: true,
        duree: 30,
        creer: function (scene, P) {
            P = P || {};
            var TX = Object.assign({
                titre: 'De la vidéo pilote au chat dessiné : comment Mickey reste Mickey',
                aria: 'Schéma en sept étapes : la vidéo pilote et son masque, la photo de Mickey et le texte, le modèle SCAIL-2 14B qui calcule une fenêtre de 33 images d\'un seul bloc, le contre-exemple image par image qui scintille, le relais entre fenêtres, puis le contrôle de la dérive et les finitions.',
                pilote: 'Vidéo pilote',
                temps: 'temps',
                masque: 'Masque (SAM 2.1)',
                photo: 'Photo de Mickey',
                texte: 'Texte (en anglais)',
                prompt: ['“A slim young brown', 'tabby kitten with', 'dark stripes…”'],
                modele: 'SCAIL-2 14B',
                modeleSous: 'une fenêtre de 33 images, calculée d\'un bloc',
                neige: 'neige de départ',
                pas: 'pas',
                photoCourt: 'photo',
                regarde: 'chaque petit carré regarde les autres images et la photo',
                memeChat: '✓ le même chat partout',
                ipiTitre: 'Image par image, avec un modèle d\'image',
                ipiSous: 'essayé, puis abandonné',
                scintille: 'scintille',
                tirage: ['chaque image tire', 'au sort son pelage'],
                fen1: 'fenêtre 1 : images 0 à 32',
                fen2: 'fenêtre 2 : images 28 à 60',
                memePhoto: ['la même photo', 'à chaque fenêtre'],
                relais: ['les 5 images communes (or)', 'passent toutes faites', 'à la fenêtre 2, comme le', 'témoin d\'un relais'],
                resume: 'Carte de 4 Go : 33 images par fenêtre, une nouvelle toutes les 28',
                thermo: '« Thermomètre »',
                seuil: 'seuil',
                depasse: 'fenêtre 4 : au-dessus du seuil',
                refaite: 'fenêtre 4 refaite : sous le seuil',
                couleur: 'Couleur',
                rendu: 'rendu',
                photoMin: 'photo',
                calee: 'calée sur la photo',
                finitions: 'Finitions',
                recolle: ['recollé, ou image', 'gardée entière'],
                sansIA: 'sans IA générative',
                fin: 'Le même chat d\'un bout à l\'autre',
                ph1: '<b>1. La vidéo pilote.</b> Pas de capture de mouvement, ni capteurs ni combinaison : le geste vient d\'une vidéo qui existe déjà. Chacune de ses images sert de guide ; le modèle la lit directement, sans passer par un squelette.',
                ph2: '<b>2. Le masque.</b> Sous chaque image, la silhouette du personnage, détourée puis suivie d\'image en image par SAM 2.1. Ce masque dit <b>où</b> dessiner, image par image.',
                ph3: '<b>3. La photo et le texte.</b> Une vraie photo de Mickey, détourée sur fond noir, dit <b>qui</b> dessiner : cet individu-là, pas « un » chat tigré. Une phrase en anglais décrit le type de chat, la scène et la lumière.',
                ph4: '<b>4. Un bloc d\'un coup.</b> SCAIL-2 14B ne dessine pas image par image : toute une fenêtre de 33 images part de la neige et se nettoie en même temps, en 6 à 8 pas. Chaque petit carré d\'image, un jeton, « regarde » ceux des autres images et de la photo : rayures, couleur et oreilles sont décidées une seule fois pour tout le bloc.',
                ph5: '<b>5. Image par image : essayé, puis abandonné.</b> Sur le chat qui danse, un modèle d\'image a redessiné chaque image séparément : aucune ne savait rien des autres. Rayures, teinte et oreilles étaient tirées au sort à chaque fois, et la vidéo scintillait.',
                ph6: '<b>6. Le relais entre fenêtres.</b> Sur la carte de 4 Go, une fenêtre fait 33 images et une nouvelle démarre toutes les 28. Les 5 images communes (en or) sont données toutes faites à la suivante, comme le témoin d\'un relais : le modèle en prolonge la pose, les rayures et la lumière. La même photo de Mickey est donnée à chaque fenêtre.',
                ph7: '<b>7. Contrôler, puis finir.</b> Sur la scène de théâtre, un « thermomètre » mesure chaque fenêtre : au-delà d\'un seuil, elle est refaite avec une autre graine, et la couleur du pelage est calée sur celle de la photo. Les finitions se font sans IA générative : chat recollé sur l\'image d\'origine ou sur un décor fixe, ou image gardée entière.'
            }, P.tx || {});
            if (P.tx && P.tx.titre && !P.titre && scene.parentNode) {
                var tTitre = scene.parentNode.querySelector('.anim-tete strong');
                if (tTitre) tTitre.textContent = TX.titre;
            }

            var W = 520, H = 540, DUREE = 30;
            var svg = U.svg(scene, W, H, TX.aria);
            var uid = 've' + Math.floor(Math.random() * 1e9).toString(36), nc = 0;
            function vignette(parent, x, y, w, h, genre) {
                var id = uid + '-' + (nc++);
                var cp = S('clipPath', { id: id }, parent);
                S('rect', { x: x, y: y, width: w, height: h, rx: 6 }, cp);
                var gi = S('g', { 'clip-path': 'url(#' + id + ')' }, parent);
                if (genre) U.decor(gi, genre, x, y, w, h);
                return gi;
            }
            function bord(parent, x, y, w, h, attrs) {
                var a = { x: x, y: y, width: w, height: h, rx: 6, fill: 'none', 'class': 'cadre' };
                if (attrs) for (var k in attrs) a[k] = attrs[k];
                return S('rect', a, parent);
            }
            function ecrire(parent, x, y, s, cls, ancre) {
                cls = cls || 'st';
                var moyen = / st-m\b/.test(cls);   /* st-m : texte gris de 14, entre st-s (13) et st (15) */
                var e = T(parent, x, y, s, { 'class': moyen ? cls.replace(' st-m', ' st-s') : cls, 'text-anchor': ancre || 'start' });
                if (moyen) e.style.fontSize = '14px';
                return e;
            }
            function lignes(parent, x, y, tab, cls, pas, ancre) {
                tab.forEach(function (l, i) { ecrire(parent, x, y + i * pas, l, cls, ancre); });
            }

            var FW = 56, FH = 92, CX = function (k) { return 12 + k * 64; };
            var YP = 30, YM = 168, YS = 340, YC = 168, ECART = .16;
            var ROBES = ['mickey', 've-clair', 'gris', 've-sombre', 've-roux'];
            var TETES = [[1, 1], [1.1, .9], [.9, 1.14], [1.06, 1.04], [.94, .86]];

            /* ---- Zone A : la pilote, le masque, le texte ---- */
            var gA = S('g', {}, svg);
            var gPil = S('g', {}, gA), gMas = S('g', {}, gA), gTxt = S('g', {}, gA), gFl = S('g', {}, gA);
            var chPil = [], chMas = [];
            ecrire(gPil, 12, 22, TX.pilote, 'st st-b');
            for (var k = 0; k < 5; k++) {
                var gi = vignette(gPil, CX(k), YP, FW, FH, 'palais');
                chPil.push(U.chat(gi, { robe: 'blanc', x: CX(k) + FW / 2, y: YP + FH - 6, s: .6 }));
                bord(gPil, CX(k), YP, FW, FH);
            }
            U.fleche(gPil, 62, 134, 322, 134);
            ecrire(gPil, 12, 139, TX.temps, 'st st-s');
            ecrire(gMas, 12, 160, TX.masque, 'st st-b');
            for (k = 0; k < 5; k++) {
                var gm = vignette(gMas, CX(k), YM, FW, FH, 'blanc');
                chMas.push(U.chat(gm, { robe: 'masque', x: CX(k) + FW / 2, y: YM + FH - 6, s: .6 }));
                bord(gMas, CX(k), YM, FW, FH);
            }
            ecrire(gTxt, 424, 22, TX.photo, 'st st-b', 'middle');
            ecrire(gTxt, 340, 192, TX.texte, 'st st-b');
            S('rect', { x: 340, y: 200, width: 168, height: 58, rx: 8, 'class': 'zone-fond' }, gTxt);
            var tp = S('text', { x: 348, y: 219, 'class': 'st st-mono', style: 'font-size:12.5px' }, gTxt);
            TX.prompt.forEach(function (l, i) { var ts = S('tspan', { x: 348, dy: i ? 15 : 0 }, tp); ts.textContent = l; });
            U.fleche(gFl, 168, 264, 168, 282);
            U.fleche(gFl, 424, 262, 424, 282);

            /* ---- Contre-exemple : image par image ---- */
            var gC = S('g', {}, svg), chCon = [];
            ecrire(gC, 12, 160, TX.ipiTitre, 'st st-b st-rouge');
            for (k = 0; k < 5; k++) {
                var gc = vignette(gC, CX(k), YC, FW, FH, 'palais');
                chCon.push(U.chat(gc, { robe: ROBES[k], x: CX(k) + FW / 2, y: YC + FH - 6, s: .6 }));
                bord(gC, CX(k), YC, FW, FH, { 'class': '', stroke: '#ff8a8a', 'stroke-width': 2 });
            }
            for (k = 0; k < 4; k++) {
                var bx = CX(k) + FW + 4;
                S('circle', { cx: bx, cy: YC + FH / 2, r: 10, fill: '#2e1215', stroke: '#ff8a8a', 'stroke-width': 1.5 }, gC);
                ecrire(gC, bx, YC + FH / 2 + 5, '≠', 'st st-b st-rouge', 'middle');
            }
            ecrire(gC, 352, 196, TX.scintille, 'st st-b st-grand st-rouge');
            S('path', { d: 'M352,208 l9,-7 l9,7 l9,-7 l9,7 l9,-7 l9,7 l9,-7 l9,7', fill: 'none', stroke: '#ff8a8a', 'stroke-width': 2, 'stroke-linejoin': 'round' }, gC);
            lignes(gC, 352, 234, TX.tirage, 'st st-s', 18);
            ecrire(gC, 508, 160, TX.ipiSous, 'st st-s', 'end');

            /* ---- Zone B : le bloc calculé d'un coup ---- */
            var gB = S('g', {}, svg);
            S('rect', { x: 4, y: 284, width: 512, height: 222, rx: 12, fill: '#0f2340', stroke: '#5ab8ff', 'stroke-width': 2 }, gB);
            ecrire(gB, 16, 309, TX.modele, 'st st-b st-grand');
            var tPas = ecrire(gB, 504, 309, '', 'st st-b st-or', 'end');
            var tMeme = ecrire(gB, 504, 309, TX.memeChat, 'st st-b st-vert', 'end');
            ecrire(gB, 16, 329, TX.modeleSous, 'st st-s');
            ecrire(gB, 456, 335, TX.photoCourt, 'st st-s', 'middle');
            var chOut = [], bruits = [], images = [];
            var rnd = U.hasard(17);
            for (k = 0; k < 5; k++) {
                var go = vignette(gB, CX(k), YS, FW, FH, null);
                var im = S('g', {}, go);
                U.decor(im, 'palais', CX(k), YS, FW, FH);
                chOut.push(U.chat(im, { robe: 'mickey', x: CX(k) + FW / 2, y: YS + FH - 6, s: .6 }));
                images.push(im);
                var br = S('g', {}, go);
                S('rect', { x: CX(k), y: YS, width: FW, height: FH, fill: '#767c88' }, br);
                for (var b = 0; b < 70; b++) {
                    var lum = Math.floor(25 + rnd() * 60);
                    S('rect', { x: CX(k) + rnd() * (FW - 4), y: YS + rnd() * (FH - 4), width: 4 + rnd() * 3, height: 4 + rnd() * 3, fill: rnd() < .55 ? 'hsl(' + Math.floor(rnd() * 360) + ',35%,' + lum + '%)' : 'hsl(220,6%,' + lum + '%)' }, br);
                }
                bruits.push(br);
                bord(gB, CX(k), YS, FW, FH, { 'class': '', stroke: '#6fe3a8', 'stroke-width': 2 });
            }
            ecrire(gB, 372, 394, '…', 'st st-b st-grand', 'middle');
            var gL = S('g', {}, gB), liens = [];
            var yL = YS + FH + 2, cc = function (i) { return CX(i) + FW / 2; };
            for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) {
                var d = 'M' + cc(i) + ',' + yL + ' Q' + ((cc(i) + cc(j)) / 2) + ',' + (yL + .3 * (cc(j) - cc(i))) + ' ' + cc(j) + ',' + yL;
                liens.push({ i: i, j: j, el: S('path', { d: d, fill: 'none', stroke: '#ffc46b', 'stroke-width': 2, 'stroke-linecap': 'round' }, gL) });
            }
            for (i = 0; i < 5; i++) {
                var dx = 456 - cc(i);
                var dp = 'M' + cc(i) + ',' + yL + ' Q' + ((cc(i) + 456) / 2) + ',' + (yL + .22 * dx) + ' 456,' + yL;
                liens.push({ i: i, j: -1, el: S('path', { d: dp, fill: 'none', stroke: '#6fe3a8', 'stroke-width': 2, 'stroke-linecap': 'round' }, gL) });
            }
            var tRegarde = ecrire(gB, 260, 498, TX.regarde, 'st st-s st-or', 'middle');

            /* ---- Étape 6 : le relais entre fenêtres ---- */
            var gR = S('g', {}, svg);
            var X = function (n) { return 20 + 480 * n / 61; };
            var Y1 = 112, Y2 = 214, HF = 70;
            var chFen = [];
            function fenetre(y, debut, poses) {
                var gi = vignette(gR, X(debut), y, X(debut + 33) - X(debut), HF, 'palais');
                for (var n = 1; n < 33; n++) S('line', { x1: X(debut + n), y1: y, x2: X(debut + n), y2: y + 5, stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1 }, gi);
                for (n = 1; n < 33; n++) S('line', { x1: X(debut + n), y1: y + HF - 5, x2: X(debut + n), y2: y + HF, stroke: 'rgba(255,255,255,.35)', 'stroke-width': 1 }, gi);
                poses.forEach(function (q) { chFen.push({ c: U.chat(gi, { robe: 'mickey', x: X(q), y: y + HF - 5, s: .5 }), q: q }); });
                bord(gR, X(debut), y, X(debut + 33) - X(debut), HF, { 'class': '', stroke: 'rgba(159,220,255,.6)', 'stroke-width': 1.5 });
                S('rect', { x: X(28), y: y - 4, width: X(33) - X(28), height: HF + 8, rx: 4, 'class': 'fen-ancre' }, gR);
            }
            fenetre(Y1, 0, [5, 14, 23, 30.5]);
            fenetre(Y2, 28, [30.5, 38, 46.5, 55]);
            ecrire(gR, 20, 104, TX.fen1, 'st st-s st-b');
            ecrire(gR, 500, 302, TX.fen2, 'st st-s st-b', 'end');
            lignes(gR, 20, 214, TX.relais, 'st st-m', 18);
            U.fleche(gR, X(30.5), Y1 + HF + 6, X(30.5), Y2 - 6, 'fleche fleche-or');
            ecrire(gR, 260, 330, TX.resume, 'st st-m', 'middle');
            U.fleche(gR, 306, 80, 236, 106, 'fleche fleche-vert');
            U.fleche(gR, 334, 82, 420, 208, 'fleche fleche-vert');
            lignes(gR, 350, 32, TX.memePhoto, 'st st-m st-vert', 18);
            var temoin = S('g', { 'class': 'temoin' }, gR);
            S('rect', { x: -7, y: -7, width: 14, height: 14, rx: 3 }, temoin);

            /* ---- Étape 7 : contrôler, puis finir ---- */
            var gF = S('g', {}, svg);
            var ligneF = S('line', { x1: 12, y1: 346, x2: 508, y2: 346, 'class': 'axe' }, gF);
            var gTh = S('g', {}, gF), gCo = S('g', {}, gF), gFi = S('g', {}, gF);
            ecrire(gTh, 16, 372, TX.thermo, 'st st-b');
            var GX = function (n) { return 64 + n * 38; }, GY = 384, GH = 72, SEUIL = .62;
            var jauges = [];
            for (k = 0; k < 5; k++) {
                S('circle', { cx: GX(k), cy: GY + GH + 7, r: 9, fill: '#1b2438', stroke: 'rgba(159,220,255,.4)', 'stroke-width': 1.2 }, gTh);
                S('rect', { x: GX(k) - 7, y: GY, width: 14, height: GH, rx: 7, fill: '#1b2438', stroke: 'rgba(159,220,255,.4)', 'stroke-width': 1.2 }, gTh);
                var niv = S('rect', { x: GX(k) - 4, y: GY + GH, width: 8, height: 0, rx: 3, fill: '#6fe3a8' }, gTh);
                var boule = S('circle', { cx: GX(k), cy: GY + GH + 7, r: 6, fill: '#6fe3a8' }, gTh);
                ecrire(gTh, GX(k), GY + GH + 34, String(k + 1), 'st st-s', 'middle');
                jauges.push({ niv: niv, boule: boule });
            }
            var ySeuil = GY + GH * (1 - SEUIL);
            S('line', { x1: GX(0) - 14, y1: ySeuil, x2: GX(4) + 14, y2: ySeuil, stroke: '#ff8a8a', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, gTh);
            ecrire(gTh, GX(0) - 18, ySeuil + 4, TX.seuil, 'st st-s st-rouge', 'end');
            var tJauge = ecrire(gTh, 16, 512, '', 'st st-s', 'start');

            ecrire(gCo, 316, 372, TX.couleur, 'st st-b', 'middle');
            var COUL_RENDU = '#bba980', COUL_PHOTO = '#86765f';
            var pastille = S('circle', { cx: 288, cy: 416, r: 18, fill: COUL_RENDU, stroke: '#dce6f5', 'stroke-width': 1.2 }, gCo);
            S('circle', { cx: 344, cy: 416, r: 18, fill: COUL_PHOTO, stroke: '#6fe3a8', 'stroke-width': 2 }, gCo);
            var egal = ecrire(gCo, 316, 422, '=', 'st st-b st-vert', 'middle');
            var diff = ecrire(gCo, 316, 422, '≠', 'st st-b st-rouge', 'middle');
            ecrire(gCo, 288, 454, TX.rendu, 'st st-s', 'middle');
            ecrire(gCo, 344, 454, TX.photoMin, 'st st-s', 'middle');
            ecrire(gCo, 316, 490, TX.calee, 'st st-s', 'middle');

            ecrire(gFi, 448, 372, TX.finitions, 'st st-b', 'middle');
            var gfi = vignette(gFi, 400, 380, 96, 86, 'palais');
            var chFin = U.chat(gfi, { robe: 'mickey', x: 448, y: 460, s: .7 });
            var chCtr = U.chat(gfi, { robe: 'contour', x: 448, y: 460, s: .7 });
            chCtr.g.style.opacity = .75;
            bord(gFi, 400, 380, 96, 86, { 'class': 'cadre cadre-sortie' });
            var lRec = [].concat(TX.recolle);   /* une ou deux lignes (la version anglaise peut passer une simple chaîne) */
            lignes(gFi, 448, 482, lRec, 'st st-s', 15, 'middle');
            ecrire(gFi, 448, 482 + 15 * lRec.length, TX.sansIA, 'st st-s st-vert', 'middle');
            var tFin = ecrire(gF, 260, 533, TX.fin, 'st st-b st-vert', 'middle');

            /* ---- La photo de Mickey (elle voyage d'une étape à l'autre) ---- */
            var gPh = S('g', {}, svg);
            var gpi = vignette(gPh, 384, 30, 80, 140, 'noir');
            var chPh = U.chat(gpi, { robe: 'mickey', x: 420, y: 160, s: .9 });
            chPh.poser(0, { brasG: 20, brasD: -20, bascule: 0, tete: 0, queue: .2, pas: 0 });
            S('rect', { x: 384, y: 30, width: 80, height: 140, rx: 6, fill: 'none', stroke: '#6fe3a8', 'stroke-width': 2 }, gPh);

            function teteVariee(c, k) {
                var s = TETES[k];
                if (s[0] === 1 && s[1] === 1) return;
                c.tete.setAttribute('transform', c.tete.getAttribute('transform') + ' scale(' + s[0] + ',' + s[1] + ')');
            }
            function op(el, v) { el.style.opacity = v; el.style.display = v <= 0.001 ? 'none' : ''; }

            return {
                phases: [
                    { a: 0, t: TX.ph1 }, { a: .12, t: TX.ph2 }, { a: .24, t: TX.ph3 }, { a: .36, t: TX.ph4 },
                    { a: .55, t: TX.ph5 }, { a: .68, t: TX.ph6 }, { a: .84, t: TX.ph7 }
                ],
                pReduit: .95,
                rendre: function (p) {
                    var t = p * DUREE / 1.8, k;
                    /* Opacités de chaque partie, étape par étape */
                    var oPil = cle(p, [[.12, 1], [.14, .55], [.36, .55], [.39, .35], [.55, .35], [.57, .5], [.68, .5], [.7, 0]]);
                    var oMas = cle(p, [[.12, 0], [.14, 1], [.24, 1], [.26, .55], [.36, .55], [.39, .35], [.55, .35], [.57, 0]]);
                    var oTxt = cle(p, [[.24, 0], [.26, 1], [.36, 1], [.39, .35], [.55, .35], [.57, 0]]);
                    var oFl = cle(p, [[.36, 0], [.38, 1], [.55, 1], [.57, 0]]);
                    var oCon = cle(p, [[.55, 0], [.58, 1], [.68, 1], [.7, 0]]);
                    var oBlo = cle(p, [[.36, .1], [.38, 1], [.68, 1], [.7, 0]]);
                    var oRel = cle(p, [[.69, 0], [.72, 1], [.84, 1], [.87, .75]]);
                    var oPh = cle(p, [[.24, 0], [.26, 1]]);
                    op(gPil, oPil); op(gMas, oMas); op(gTxt, oTxt); op(gFl, oFl);
                    op(gC, oCon); op(gB, oBlo); op(gR, oRel); op(gPh, oPh);

                    for (k = 0; k < 5; k++) {
                        var tk = t + k * ECART;
                        if (oPil > 0) chPil[k].poser(tk);
                        if (oMas > 0) chMas[k].poser(tk);
                        if (oBlo > 0) chOut[k].poser(tk);
                        if (oCon > 0) { chCon[k].poser(tk); teteVariee(chCon[k], k); }
                    }

                    /* La photo : à droite, puis dans le bloc, puis au-dessus des fenêtres */
                    var m1 = ease(seg(p, .36, .4)), m2 = ease(seg(p, .68, .72));
                    var px = U.lerp(U.lerp(384, 430, m1), 300, m2), py = U.lerp(U.lerp(30, 340, m1), 10, m2), ps = U.lerp(U.lerp(1, .65, m1), .5, m2);
                    gPh.setAttribute('transform', 'translate(' + (px - 384 * ps).toFixed(2) + ',' + (py - 30 * ps).toFixed(2) + ') scale(' + ps.toFixed(4) + ')');

                    /* Le bloc : toutes les images partent de la neige et se nettoient ensemble */
                    var sd = seg(p, .39, .51) * 6, kp = Math.min(6, Math.floor(sd)), fr = sd - kp;
                    var lev = kp >= 6 ? 0 : 1 - (kp + ease(Math.min(1, fr * 2.5))) / 6;
                    for (k = 0; k < 5; k++) { bruits[k].style.opacity = lev; images[k].style.opacity = 1 - .5 * lev; }
                    tPas.textContent = p < .39 ? TX.neige : TX.pas + ' ' + Math.min(6, kp + 1);
                    op(tPas, p < .55 ? 1 : 0); op(tMeme, cle(p, [[.55, 0], [.57, 1]]));
                    var oL = cle(p, [[.41, 0], [.45, 1], [.55, 1], [.57, .3]]);
                    var act = Math.floor(p * DUREE / 1.1) % 5;
                    liens.forEach(function (L) { L.el.style.opacity = oL * (L.i === act || L.j === act ? .95 : .16); });
                    op(gL, oL > 0 ? 1 : 0);
                    tRegarde.style.opacity = cle(p, [[.41, 0], [.45, 1]]);

                    /* Le relais */
                    if (oRel > 0) {
                        chFen.forEach(function (f) { f.c.poser(t + f.q * .05); });
                        var tt = seg(p, .72, .84) * 3 % 1, vis = p >= .72 && p < .84;
                        var x0 = X(30.5), ya = Y1 + HF / 2, yb = Y2 + HF / 2, e = ease(tt);
                        temoin.setAttribute('transform', 'translate(' + (x0 + Math.sin(e * Math.PI) * 34).toFixed(1) + ',' + U.lerp(ya, yb, e).toFixed(1) + ')');
                        op(temoin, vis ? Math.min(1, Math.sin(tt * Math.PI) * 3) : 0);
                    }

                    /* Contrôler, puis finir */
                    op(gF, p >= .7 ? 1 : 0);
                    if (p >= .7) {
                        /* en aperçu pendant l'étape 6, puis chaque partie s'allume à son tour */
                        var base = cle(p, [[.7, 0], [.73, .14]]);
                        op(ligneF, p < .84 ? base : cle(p, [[.84, .14], [.85, 1]]));
                        op(gTh, p < .84 ? base : cle(p, [[.84, .14], [.85, 1]]));
                        var cibles = [.34, .4, .36, .86, .42], h = [];
                        for (k = 0; k < 5; k++) h.push(cibles[k] * ease(seg(p, .85 + k * .01, .86 + k * .01)));
                        var redo = ease(seg(p, .898, .908));
                        h[3] = .86 * ease(seg(p, .88, .89)) * (1 - redo) + .38 * redo;
                        h[4] = cibles[4] * ease(seg(p, .908, .918));
                        for (k = 0; k < 5; k++) {
                            var hh = GH * h[k], rouge = h[k] > SEUIL;
                            jauges[k].niv.setAttribute('y', (GY + GH - hh).toFixed(1));
                            jauges[k].niv.setAttribute('height', hh.toFixed(1));
                            jauges[k].niv.setAttribute('fill', rouge ? '#ff8a8a' : '#6fe3a8');
                            jauges[k].boule.setAttribute('fill', rouge ? '#ff8a8a' : '#6fe3a8');
                        }
                        if (p < .889) { tJauge.textContent = ''; }
                        else if (p < .903) { tJauge.textContent = TX.depasse; tJauge.setAttribute('class', 'st st-s st-rouge'); }
                        else { tJauge.textContent = TX.refaite; tJauge.setAttribute('class', 'st st-s st-vert'); }
                        op(gCo, p < .84 ? base : cle(p, [[.84, .14], [.9, .14], [.91, 1]]));
                        var cm = ease(seg(p, .912, .932));
                        pastille.setAttribute('fill', melange(COUL_RENDU, COUL_PHOTO, cm));
                        op(egal, cm >= 1 ? 1 : 0); op(diff, cm >= 1 ? 0 : 1);
                        op(gFi, p < .84 ? base : cle(p, [[.84, .14], [.925, .14], [.94, 1]]));
                        chFin.poser(t); chCtr.poser(t);
                        op(tFin, cle(p, [[.94, 0], [.95, 1]]));
                    }
                }
            };
        }
    };
})();
