/* Réalisations IA — animations, lot 2 : LoRA, distillation et guidage, fenêtres, dérive, quantification,
   mémoire, boucle de validation, fondu. */
(function () {
    'use strict';
    var A = window.RIA_ANIMS, U = window.RIA_U, S = U.S, T = U.T, seg = U.seg, ease = U.ease;

    function grille(parent, x, y, nx, ny, c, couleur) {
        var g = S('g', {}, parent), cel = [];
        for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) cel.push(S('rect', { x: x + i * c, y: y + j * c, width: c - 1.2, height: c - 1.2, rx: 1.5, fill: couleur || '#555' }, g));
        return { g: g, cel: cel };
    }
    function gris(v) { var k = Math.round(70 + 120 * v); return 'rgb(' + k + ',' + k + ',' + (k + 12) + ')'; }

    /* ===== LoRA ===== */
    var EFFETS_LORA = {
        relight: { titre: 'LoRA relight', sans: 'sans relight : pelage gris argenté', avec: 'avec relight : la lumière de la photo s\'accorde à la scène', robes: ['argent', 'mickey'] },
        dpo: { titre: 'LoRA DPO', sans: 'sans DPO : plus d\'erreurs dans les zones de détail', avec: 'avec DPO : moins de mains ou pattes déformées', robes: null },
        lightx2v: { titre: 'LoRA lightx2v (distillation)', sans: 'sans lightx2v : une quarantaine de pas', avec: 'avec lightx2v : 6 à 8 pas suffisent', robes: null },
        identite: { titre: 'LoRA d\'identité', sans: 'sans LoRA d\'identité : « un » chat tigré', avec: 'avec : le modèle d\'image a appris Mickey sur ses photos', robes: ['gris', 'mickey'] }
    };
    A['a-lora'] = {
        titre: 'Le LoRA : corriger un grand modèle avec deux petites matrices',
        duree: 18,
        creer: function (scene, P, lect) {
            var eff = EFFETS_LORA[P.nom] || EFFETS_LORA.relight;
            var W = 480, Hh = 330, n = 10, c = 13;
            var svg = U.svg(scene, W, Hh, 'Une grande matrice de réglages figés à laquelle on ajoute le produit de deux matrices fines.');
            var r = U.hasard(11);
            var w0 = [], Bv = [], Av = [];
            for (var i = 0; i < n * n; i++) w0.push(r());
            for (i = 0; i < n * 2; i++) { Bv.push(r() * 2 - 1); Av.push(r() * 2 - 1); }
            var dW = [];
            for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) dW.push(Bv[y * 2] * Av[x] + Bv[y * 2 + 1] * Av[n + x]);
            var gW = grille(svg, 20, 50, n, n, c);
            T(svg, 20 + n * c / 2, 36, 'W : réglages appris', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var tW = T(svg, 20 + n * c / 2, 50 + n * c + 20, 'figés, non modifiés', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var plus = T(svg, 175, 50 + n * c / 2 + 8, '+', { 'text-anchor': 'middle', 'class': 'st st-tres-grand st-or' });
            var gB = grille(svg, 200, 50, 2, n, c, '#ffc46b');
            var fois = T(svg, 244, 50 + n * c / 2 + 6, '×', { 'text-anchor': 'middle', 'class': 'st st-grand st-or' });
            var gA = grille(svg, 258, 50 + n * c / 2 - c, n, 2, c, '#ffc46b');
            T(svg, 213, 36, 'B', { 'text-anchor': 'middle', 'class': 'st st-b st-or' });
            T(svg, 258 + n * c / 2, 50 + n * c / 2 - c - 10, 'A', { 'text-anchor': 'middle', 'class': 'st st-b st-or' });
            var tBA = T(svg, 200, 50 + n * c + 20, 'B et A : fines, apprises', { 'class': 'st st-s st-or' });
            gB.cel.forEach(function (e, k) { var v = Bv[k]; e.setAttribute('fill', v > 0 ? 'rgba(255,196,107,' + (.35 + .65 * v) + ')' : 'rgba(90,184,255,' + (.35 - .65 * v) + ')'); });
            gA.cel.forEach(function (e, k) { var v = Av[(k % n) + (k >= n ? n : 0)]; e.setAttribute('fill', v > 0 ? 'rgba(255,196,107,' + (.35 + .65 * v) + ')' : 'rgba(90,184,255,' + (.35 - .65 * v) + ')'); });
            var res = S('g', {}, svg);
            T(res, 20 + n * c / 2, 252, 'W + force × (B × A)', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var compte = T(res, 20, 284, 'Exemple : une couche de 5 120 × 5 120 = 26,2 millions de réglages.', { 'class': 'st st-s' });
            var compte2 = T(res, 20, 304, 'Un LoRA de rang 32 n\'en ajoute que 2 × 5 120 × 32 = 327 680 (1,25 %).', { 'class': 'st st-s' });
            var eg = S('g', {}, svg);
            var cl = 'cl' + Math.floor(Math.random() * 1e6);
            var cp = S('clipPath', { id: cl }, eg); S('rect', { x: 372, y: 140, width: 100, height: 110, rx: 8 }, cp);
            var egi = S('g', { 'clip-path': 'url(#' + cl + ')' }, eg);
            U.decor(egi, 'palais', 372, 140, 100, 110);
            var chats = [];
            if (eff.robes) {
                chats.push(U.chat(egi, { robe: eff.robes[0], x: 422, y: 242, s: .9 }));
                chats.push(U.chat(egi, { robe: eff.robes[1], x: 422, y: 242, s: .9 }));
                chats.forEach(function (ch) { ch.poser(.2, { bascule: 0 }); });
            } else eg.style.display = 'none';
            var tEff = T(svg, 422, 132, eff.titre, { 'text-anchor': 'middle', 'class': 'st st-s st-or' });
            if (!eff.robes) tEff.style.display = 'none';
            var force = P.force !== undefined ? P.force : 1;
            var l1 = U.H('label', { 'class': 'reglage' }, lect.extra); U.H('span', {}, l1, 'Force du LoRA');
            var rf = U.H('input', { type: 'range', min: 0, max: 1.5, step: .05, value: force }, l1); var vf = U.H('output', {}, l1, String(force).replace('.', ','));
            rf.addEventListener('input', function () { force = +rf.value; vf.textContent = rf.value.replace('.', ','); lect.redessiner(); });
            return {
                phases: [
                    { a: 0, t: '<b>Un grand modèle</b>, ce sont d\'immenses tableaux de réglages appris (ici <b>W</b>). Le réentraîner en entier serait hors de portée d\'un PC portable.' },
                    { a: .2, t: '<b>Le LoRA</b> (« adaptation de faible rang ») ajoute deux matrices fines, <b>B</b> et <b>A</b>, apprises à part pour un effet précis. W, lui, ne change pas.' },
                    { a: .42, t: '<b>Leur produit B × A</b> a la taille de W, mais il est décrit par très peu de nombres : une correction « légère », qui suit quelques grandes directions.' },
                    { a: .62, t: '<b>Au calcul</b>, la correction est ajoutée à W avec une <b>force</b> réglable (par exemple 1 ou 0,8). Plusieurs LoRA peuvent se brancher en même temps.' },
                    { a: .8, t: '<b>' + eff.titre + '</b> : ' + eff.sans + ' ; ' + eff.avec + '.' }
                ],
                rendre: function (p) {
                    var a = seg(p, .2, .34), b = seg(p, .42, .58), cc = seg(p, .62, .78), d = seg(p, .8, .95);
                    gB.g.style.opacity = a; gA.g.style.opacity = a; fois.style.opacity = a; tBA.style.opacity = a;
                    plus.style.opacity = Math.max(b, 0); res.style.opacity = cc;
                    var f = force * cc;
                    gW.cel.forEach(function (e, k) {
                        if (b > 0 && cc === 0) {
                            var v = dW[k] * b;
                            e.setAttribute('fill', v > 0 ? 'rgba(255,196,107,' + Math.min(1, .25 + Math.abs(v)) + ')' : 'rgba(90,184,255,' + Math.min(1, .25 + Math.abs(v)) + ')');
                        } else e.setAttribute('fill', gris(U.clamp(w0[k] + dW[k] * .35 * f, 0, 1)));
                    });
                    tW.textContent = cc > 0 ? 'modifiés par la correction' : (b > 0 ? 'B × A : la correction' : 'figés, non modifiés');
                    if (chats.length) { chats[1].g.style.opacity = U.clamp(d * force, 0, 1); }
                }
            };
        }
    };

    /* ===== Distillation et guidage (CFG) ===== */
    A['a-distillation-cfg'] = {
        titre: 'Moins de calculs : la distillation et le guidage à 1',
        duree: 18,
        creer: function (scene, P) {
            var W = 480, Hh = 330;
            var svg = U.svg(scene, W, Hh, 'Comparaison du nombre de passages du modèle : 80 sans distillation, 6 avec.');
            var nA = 80, nB = P.pas || 6;
            T(svg, 12, 30, 'Sans distillation : 40 pas × 2 calculs (avec et sans texte)', { 'class': 'st st-b' });
            var cA = [];
            for (var i = 0; i < nA; i++) cA.push(S('rect', { x: 12 + (i % 40) * 11.5, y: 42 + Math.floor(i / 40) * 14, width: 9.5, height: 11, rx: 2, 'class': 'passage' }, svg));
            T(svg, 12, 110, 'Avec le LoRA lightx2v : ' + nB + ' pas × 1 calcul (guidage réglé à 1)', { 'class': 'st st-b' });
            var cB = [];
            for (i = 0; i < nB; i++) cB.push(S('rect', { x: 12 + i * 11.5, y: 117, width: 9.5, height: 11, rx: 2, 'class': 'passage passage-b' }, svg));
            var tA = T(svg, 12, 86, '', { 'class': 'st st-s' });
            var tB = T(svg, 90, 126, '', { 'class': 'st st-s' });
            // Schéma du guidage : deux flèches
            var gv = S('g', {}, svg);
            var ox = 120, oy = 280;
            S('circle', { cx: ox, cy: oy, r: 5, fill: '#dce6f5' }, gv);
            T(gv, ox - 8, oy + 22, 'image en cours', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var fSans = U.fleche(gv, ox, oy, ox + 90, oy - 40, 'fleche');
            var fAvec = U.fleche(gv, ox, oy, ox + 110, oy - 82, 'fleche fleche-vert');
            var fG = U.fleche(gv, ox, oy, ox + 150, oy - 166 + 40, 'fleche fleche-or');
            var tSans = T(gv, ox + 96, oy - 34, 'sans texte', { 'class': 'st st-s' });
            var tAvec = T(gv, ox + 116, oy - 82, 'avec texte', { 'class': 'st st-s st-vert' });
            var tG = T(gv, ox + 156, oy - 126, 'guidage : on force l\'écart', { 'class': 'st st-s st-or' });
            var tUn = T(gv, 240, 318, '', { 'text-anchor': 'middle', 'class': 'st st-s st-vert' });
            return {
                phases: [
                    { a: 0, t: '<b>Un pas = un passage complet dans le modèle.</b> Sans astuce, il faut une quarantaine de pas, et le <b>guidage sans classifieur (CFG)</b> en double le coût : chaque pas calcule une fois avec le texte, une fois sans.' },
                    { a: .32, t: '<b>La distillation</b> apprend à un modèle « élève » à faire en quelques pas ce que le modèle d\'origine fait en des dizaines. Le LoRA lightx2v en est issu : 6 à 8 pas suffisent.' },
                    { a: .58, t: '<b>Le guidage, en clair</b> : on compare la direction « avec texte » à la direction « sans texte », et on pousse plus loin dans l\'écart, pour que le texte compte davantage.' },
                    { a: .8, t: '<b>Guidage réglé à 1</b> : on suit simplement la direction « avec texte » ; le calcul « sans texte » devient inutile. Avec lightx2v, qui a appris à s\'en passer, chaque pas ne coûte qu\'un calcul. Contrepartie : un rendu un peu moins fin.' }
                ],
                rendre: function (p) {
                    var t = seg(p, .02, .5);
                    var kA = Math.floor(t * nA), kB = Math.min(nB, Math.floor(t * nA));
                    cA.forEach(function (r, i) { r.classList.toggle('fait', i < kA); r.classList.toggle('avec', i % 2 === 0); });
                    cB.forEach(function (r, i) { r.classList.toggle('fait', i < kB); });
                    tA.textContent = kA + ' / ' + nA + ' passages';
                    tB.textContent = kB + ' / ' + nB + (kB >= nB ? ' : terminé' : ' passages');
                    var g = seg(p, .58, .7), u = seg(p, .8, .9);
                    gv.style.opacity = p >= .55 ? 1 : .15;
                    fSans.style.opacity = u > 0 ? .2 : 1; tSans.style.opacity = u > 0 ? .25 : 1;
                    fG.style.opacity = g * (1 - u); tG.style.opacity = g * (1 - u);
                    tUn.textContent = u > 0 ? 'guidage = 1 : seule la direction « avec texte »' : '';
                }
            };
        }
    };

    /* ===== Fenêtres glissantes et images d'ancrage ===== */
    A['a-fenetres'] = {
        titre: 'Faire long par morceaux : fenêtres et images d\'ancrage',
        duree: 22,
        creer: function (scene, P) {
            var total = P.total || 358, L = P.longueur || 33, pas = P.pas || 28, anc = P.ancrage !== undefined ? P.ancrage : 5, cad = P.cadence || 24;
            var debuts = [];
            if (P.debuts) debuts = P.debuts.slice();
            else for (var d = 0; d + anc < total; d += pas) { debuts.push(d); if (d + L >= total) break; }
            var n = debuts.length;
            var ordre = debuts.map(function (_, i) { return i; });
            if (P.sens === 'inverse') ordre.reverse();
            if (P.ordre) ordre = P.ordre.slice();
            var W = 480, Hh = 250, x0 = 14, x1 = 466;
            var X = function (f) { return x0 + (x1 - x0) * f / total; };
            var svg = U.svg(scene, W, Hh, 'Frise de ' + total + ' images couverte par ' + n + ' fenêtres de ' + L + ' images qui se chevauchent.');
            if (P.nom) T(svg, x0, 22, P.nom, { 'class': 'st st-b' });
            var yBar = 180;
            S('rect', { x: x0, y: yBar, width: x1 - x0, height: 14, rx: 4, fill: '#1b2438' }, svg);
            var rempli = S('g', {}, svg);
            T(svg, x0, yBar + 34, '0', { 'class': 'st st-s' });
            T(svg, x1, yBar + 34, total + ' images · ' + (total / cad).toFixed(1).replace('.', ',') + ' s à ' + cad + ' i/s', { 'text-anchor': 'end', 'class': 'st st-s' });
            var fen = [];
            debuts.forEach(function (s, i) {
                var e = Math.min(total - 1, s + L - 1);
                var voie = i % 2, y = 70 + voie * 46;
                var g = S('g', { 'class': 'fen' + (voie ? ' fen-b' : '') }, svg);
                var r = S('rect', { x: X(s), y: y, width: Math.max(2, X(e + 1) - X(s)), height: 32, rx: 5, 'class': 'fen-cadre' }, g);
                var prog = S('rect', { x: X(s), y: y, width: 0, height: 32, rx: 5, 'class': 'fen-prog' }, g);
                var ancre = null;
                var aDebut = P.sens === 'inverse' ? (e - anc + 1) : s;
                if (anc > 0 && ((P.sens !== 'inverse' && i > 0) || (P.sens === 'inverse' && i < n - 1))) ancre = S('rect', { x: X(aDebut), y: y - 4, width: Math.max(2, X(aDebut + anc) - X(aDebut)), height: 40, rx: 3, 'class': 'fen-ancre' }, g);
                var lab = T(g, (X(s) + X(e + 1)) / 2, y + 21, String(i + 1), { 'text-anchor': 'middle', 'class': 'st st-xs st-b' });
                var bande = S('rect', { x: X(s), y: yBar, width: X(e + 1) - X(s), height: 14, rx: 3, 'class': 'fen-bande' }, rempli);
                fen.push({ g: g, prog: prog, ancre: ancre, s: s, e: e, w: X(e + 1) - X(s), bande: bande, lab: lab });
            });
            var temoin = S('g', { 'class': 'temoin' }, svg);
            S('rect', { x: -9, y: -9, width: 18, height: 18, rx: 4 }, temoin);
            var info = T(svg, x0, 48, '', { 'class': 'st st-s' });
            var etat = {};
            var tf = function (p) { return U.clamp((p - .03) / .85, 0, 1) * n; };
            return {
                pReduit: .999,
                rendre: function (p) {
                    var x = tf(p), k = Math.floor(x), fr = x - k;
                    fen.forEach(function (f, j) {
                        var rang = ordre.indexOf(j);
                        var fait = rang < k, cours = rang === k;
                        f.g.style.opacity = fait || cours ? 1 : .18;
                        f.prog.setAttribute('width', fait ? f.w : (cours ? f.w * ease(U.clamp((fr - .25) / .75, 0, 1)) : 0));
                        f.bande.style.opacity = fait ? 1 : (cours ? .5 : 0);
                        if (f.ancre) f.ancre.style.opacity = fait || (cours && fr > .05) ? 1 : 0;
                    });
                    temoin.style.opacity = 0;
                    if (k < n && k > 0 && anc > 0) {
                        var j = ordre[k], prec = ordre[k - 1];
                        var f = fen[j], fp = fen[prec];
                        if (Math.abs(j - prec) === 1 && fr < .3) {
                            var t = ease(fr / .3);
                            var depX = P.sens === 'inverse' ? X(fp.s + anc / 2) : X(fp.e - anc / 2), arrX = P.sens === 'inverse' ? X(f.e - anc / 2) : X(f.s + anc / 2);
                            var yA = 70 + (prec % 2) * 46 + 16, yB = 70 + (j % 2) * 46 + 16;
                            temoin.setAttribute('transform', 'translate(' + U.lerp(depX, arrX, t) + ',' + (U.lerp(yA, yB, t) - Math.sin(t * Math.PI) * 30) + ')');
                            temoin.style.opacity = 1;
                        }
                    }
                    etat.k = Math.min(k, n - 1); etat.fin = k >= n;
                    var jj = ordre[etat.k], ff = fen[jj];
                    info.textContent = etat.fin ? n + ' fenêtres calculées' : 'Fenêtre ' + (jj + 1) + ' sur ' + n + ' : images ' + ff.s + ' à ' + ff.e;
                },
                legende: function (p) {
                    if (p < .03) return 'La vidéo compte <b>' + total + ' images</b>. Elle ne tient pas en mémoire d\'un coup : elle est calculée par morceaux de <b>' + L + ' images</b>, les <b>fenêtres</b>' + (P.duree_fenetre ? ', de ' + P.duree_fenetre + ' de calcul chacune' : '') + '.';
                    if (etat.fin) return '<b>' + n + ' fenêtres</b> de ' + L + ' images' + (anc ? ', une nouvelle toutes les ' + pas + ' images : deux voisines partagent ' + anc + ' images.' : '.') + (P.fin ? ' ' + P.fin : ' Les raccords ne se voient pas : l\'image commune diffère à peine d\'une fenêtre à l\'autre.');
                    var jj = ordre[etat.k], ff = fen[jj];
                    var s = '<b>Fenêtre ' + (jj + 1) + ' sur ' + n + '</b> : images ' + ff.s + ' à ' + ff.e + ' (' + ((ff.e - ff.s + 1) / cad).toFixed(1).replace('.', ',') + ' s de vidéo).';
                    if (etat.k > 0 && anc > 0) s += ' Elle reçoit toutes faites les <b>' + anc + ' images d\'ancrage</b> de la fenêtre ' + (P.sens === 'inverse' ? 'suivante, déjà calculée' : 'précédente') + ', comme le témoin d\'une course de relais : la pose, les rayures et la lumière continuent sans saut.';
                    else if (etat.k === 0) s += ' La première fenêtre part seulement de la pilote, du masque, de la photo et du texte.';
                    return s;
                }
            };
        }
    };

    /* ===== La dérive ===== */
    A['a-derive'] = {
        titre: 'La dérive : une photocopie de photocopie',
        duree: 18,
        creer: function (scene, P) {
            var W = 480, Hh = 300, n = 6, cw = 68, ch = 92;
            var svg = U.svg(scene, W, Hh, 'Deux rangées de fenêtres : en haut, les défauts s\'accumulent ; en bas, avec des ancres nettoyées, ils restent stables.');
            var r = U.hasard(5);
            function rangee(y, propre) {
                var cartes = [];
                for (var i = 0; i < n; i++) {
                    var x = 12 + i * 77;
                    var g = S('g', {}, svg);
                    var cl = 'dv' + Math.floor(Math.random() * 1e7);
                    var cp = S('clipPath', { id: cl }, g); S('rect', { x: x, y: y, width: cw, height: ch, rx: 6 }, cp);
                    var gi = S('g', { 'clip-path': 'url(#' + cl + ')' }, g);
                    U.decor(gi, 'scene', x, y, cw, ch);
                    var c1 = U.chat(gi, { robe: 'mickey', x: x + cw / 2, y: y + ch - 6, s: .72 }); c1.poser(.1 + i * .07);
                    var c2 = U.chat(gi, { robe: 'blanc', x: x + cw / 2, y: y + ch - 6, s: .72 }); c2.poser(.1 + i * .07);
                    var blanc = propre ? 0 : Math.pow(i / (n - 1), 1.3) * .8;
                    c2.g.style.opacity = blanc;
                    var conf = S('g', {}, gi);
                    var nb = propre ? 2 : Math.round(2 + Math.pow(i, 2.1) * 4);
                    for (var k = 0; k < nb; k++) S('circle', { cx: x + r() * cw, cy: y + r() * ch * .8, r: 1.6 + r() * 1.6, fill: 'hsl(' + Math.floor(r() * 360) + ',90%,60%)' }, conf);
                    S('rect', { x: x, y: y, width: cw, height: ch, rx: 6, fill: 'none', 'class': 'cadre' }, g);
                    T(g, x + cw / 2, y + ch + 15, 'fenêtre ' + (i + 1), { 'text-anchor': 'middle', 'class': 'st st-xs' });
                    if (i < n - 1) U.fleche(g, x + cw + 1, y + ch / 2, x + 76, y + ch / 2, 'fleche ' + (propre ? 'fleche-vert' : 'fleche-rouge'));
                    cartes.push(g);
                }
                return cartes;
            }
            T(svg, 12, 20, 'Ancres reprises telles quelles', { 'class': 'st st-b st-rouge' });
            var haut = rangee(28, false);
            T(svg, 12, 172, 'Ancres nettoyées avant usage', { 'class': 'st st-b st-vert' });
            var bas = rangee(180, true);
            return {
                phases: [
                    { a: 0, t: '<b>Chaque fenêtre commence par la fin de la précédente</b> (les images d\'ancrage). C\'est ce qui assure la continuité…' },
                    { a: .12, t: '…mais elle en recopie aussi <b>les petits défauts</b>, et les amplifie : quelques points colorés deviennent des confettis, le pelage pâlit un peu plus à chaque fenêtre. C\'est la <b>dérive</b>, comme une photocopie de photocopie.' },
                    { a: .55, t: '<b>Remède 1 : nettoyer les ancres</b> avant de les transmettre (décor remplacé par celui de la pilote, contraste ramené, pelage recentré vers la couleur de la photo). Le défaut ne se transmet plus.' },
                    { a: .8, t: '<b>Remède 2 : un « thermomètre »</b> mesure le bruit et la couleur de chaque fenêtre ; au-delà d\'un seuil, la fenêtre est refaite avec une autre graine. Et une recette se teste sur plusieurs fenêtres enchaînées, jamais sur une seule.' }
                ],
                rendre: function (p) {
                    var a = seg(p, .02, .5) * n, b = seg(p, .55, .78) * n;
                    haut.forEach(function (g, i) { g.style.opacity = i < a ? 1 : .08; });
                    bas.forEach(function (g, i) { g.style.opacity = i < b ? 1 : .08; });
                }
            };
        }
    };

    /* ===== Quantification ===== */
    function fp4(v) {
        var niv = [0, .5, 1, 1.5, 2, 3, 4, 6], a = Math.abs(v), m = 0, best = 99;
        niv.forEach(function (x) { if (Math.abs(x - a) < best) { best = Math.abs(x - a); m = x; } });
        return (v < 0 ? -1 : 1) * m;
    }
    A['a-quantification'] = {
        titre: 'Compresser les nombres : 16, 8 puis 4 bits',
        duree: 20,
        creer: function (scene, P) {
            var W = 480, Hh = 346;
            var svg = U.svg(scene, W, Hh, 'Seize poids arrondis sur peu de valeurs possibles, et la taille du fichier qui diminue.');
            var r = U.hasard(3), vals = [];
            for (var i = 0; i < 16; i++) vals.push((r() * 2 - 1) * (.4 + .6 * r()));
            var max = Math.max.apply(null, vals.map(Math.abs)), echelle = max / 6;
            var x0 = 24, y0 = 40, yM = 130, h = 80, bw = 16;
            T(svg, x0, 24, 'Un bloc de 16 poids du modèle', { 'class': 'st st-b' });
            S('line', { x1: x0, y1: yM, x2: x0 + 16 * 24, y2: yM, 'class': 'axe' }, svg);
            var niveaux = S('g', {}, svg);
            [-6, -4, -3, -2, -1.5, -1, -.5, .5, 1, 1.5, 2, 3, 4, 6].forEach(function (q) {
                var y = yM - q * echelle / max * h;
                S('line', { x1: x0, y1: y, x2: x0 + 16 * 24, y2: y, 'class': 'niveau' }, niveaux);
            });
            var barres = vals.map(function (v, i) { return S('rect', { x: x0 + i * 24 + 4, width: bw, rx: 2, 'class': 'barre-poids' }, svg); });
            var tEch = T(svg, x0 + 16 * 24, yM - h - 8, '', { 'text-anchor': 'end', 'class': 'st st-xs st-or' });
            // Le même nombre sur 16, 8, 4 bits
            var gb = S('g', {}, svg);
            var lignes = [['16 bits', 16, '0,73828', '#5ab8ff'], ['8 bits', 8, '0,75', '#6fe3a8'], ['4 bits', 4, '0,75 (× échelle du bloc)', '#ffc46b']];
            var lg = lignes.map(function (L, k) {
                var y = 238 + k * 26, g = S('g', {}, gb);
                T(g, x0, y + 13, L[0], { 'class': 'st st-s st-b' });
                for (var b = 0; b < L[1]; b++) S('rect', { x: x0 + 62 + b * 13, y: y, width: 11, height: 17, rx: 2, fill: L[3], opacity: (b * 7 + k) % 3 ? .9 : .35 }, g);
                T(g, x0 + 62 + L[1] * 13 + 8, y + 13, L[2], { 'class': 'st st-s' });
                return g;
            });
            T(gb, x0, 228, 'Un poids, 0,738…, rangé selon la précision :', { 'class': 'st st-s' });
            // Taille du fichier
            var gt = S('g', {}, svg);
            var tTaille = T(gt, 240, 336, '', { 'text-anchor': 'middle', 'class': 'st st-b st-or' });
            return {
                phases: [
                    { a: 0, t: '<b>Un paramètre est un nombre à virgule.</b> Stocké sur 16 bits, il est précis mais prend 2 octets : SCAIL-2 14B pèse alors <b>32,8 Go</b>.' },
                    { a: .25, t: '<b>Sur 8 bits</b>, deux fois moins de place : le nombre est arrondi à la valeur permise la plus proche. L\'encodeur de texte umT5-XXL est ainsi réduit à 6,7 Go.' },
                    { a: .5, t: '<b>Sur 4 bits</b>, il ne reste que 16 valeurs possibles. Le format <b>NVFP4</b> range donc les poids par <b>blocs de 16</b> qui partagent un <b>facteur d\'échelle</b> (sur 8 bits), plus un facteur commun à tout le tableau : chaque bloc garde sa propre plage.' },
                    { a: .75, t: 'Le fichier de SCAIL-2 utilisé mélange <b>NVFP4 (4 bits) et MXFP8 (8 bits)</b> : <b>11 Go au lieu de 32,8</b>, environ trois fois plus léger, au prix d\'un peu de précision.' }
                ],
                rendre: function (p) {
                    var q8 = seg(p, .25, .4), q4 = seg(p, .5, .7);
                    vals.forEach(function (v, i) {
                        var v8 = Math.round(v * 32) / 32;
                        var v4 = fp4(v / echelle) * echelle;
                        var cible = U.lerp(U.lerp(v, v8, q8), v4, q4);
                        var hh = cible / max * h;
                        barres[i].setAttribute('y', hh >= 0 ? yM - hh : yM);
                        barres[i].setAttribute('height', Math.max(1, Math.abs(hh)));
                        barres[i].classList.toggle('q4', q4 > .9);
                    });
                    niveaux.style.opacity = q4;
                    tEch.textContent = q4 > 0 ? 'valeurs permises × facteur d\'échelle du bloc' : '';
                    lg[0].style.opacity = 1; lg[1].style.opacity = p >= .25 ? 1 : .15; lg[2].style.opacity = p >= .5 ? 1 : .15;
                    tTaille.textContent = p < .75 ? (p < .25 ? 'SCAIL-2 en 16 bits : 32,8 Go' : (p < .5 ? '8 bits : ÷ 2' : '4 bits : ÷ 4 (+ échelles)')) : 'Fichier utilisé : 11 Go';
                }
            };
        }
    };

    /* ===== Mémoire : disque, mémoire vive, carte graphique ===== */
    A['a-memoire'] = {
        titre: 'Faire tenir des modèles cinq fois trop gros dans une carte de 4 Go',
        duree: 20,
        creer: function (scene, P) {
            var W = 480, Hh = 330;
            var vram = P.carte_go || 4, ram = P.memoire_vive_go || 14, petit = vram <= 4;
            var svg = U.svg(scene, W, Hh, 'Les morceaux du modèle passent de la mémoire vive vers la carte graphique, un par un.');
            var zones = [
                { x: 10, w: 130, nom: 'Disque', sous: 'la cave : grande, lente' },
                { x: 154, w: 176, nom: 'Mémoire vive · ' + ram + ' Go', sous: 'l\'entrepôt' },
                { x: 344, w: 126, nom: 'Carte graphique · ' + vram + ' Go', sous: petit ? 'l\'établi : rapide, minuscule' : 'l\'établi : rapide, petit' }
            ];
            zones.forEach(function (z, i) {
                var g = S('g', { 'class': 'zone' }, svg);
                S('rect', { x: z.x, y: 40, width: z.w, height: 210, rx: 10 }, g);
                T(g, z.x + z.w / 2, 26, z.nom, { 'text-anchor': 'middle', 'class': 'st st-b' + (i === 2 ? ' st-or' : '') });
                T(g, z.x + z.w / 2, 268, z.sous, { 'text-anchor': 'middle', 'class': 'st st-s' });
            });
            var fichiers = S('g', {}, svg);
            [['SCAIL-2 (11 Go)', 70], ['umT5-XXL (texte)', 40], ['CLIP, VAE, 3 LoRA', 26]].forEach(function (f, k) {
                S('rect', { x: 20, y: 52 + k * 42, width: 110, height: 34, rx: 6, fill: '#1e2a44', stroke: '#4f6b95' }, fichiers);
                T(fichiers, 75, 74 + k * 42, f[0], { 'text-anchor': 'middle', 'class': 'st st-xs' });
            });
            var echange = S('g', {}, svg);
            S('rect', { x: 20, y: 186, width: 110, height: 50, rx: 6, fill: '#2a1f0c', stroke: '#ffc46b', 'stroke-dasharray': '4 3' }, echange);
            T(echange, 75, 206, 'fichier d\'échange', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' });
            T(echange, 75, 222, petit ? '5,6 à 5,8 Go' : 'en réserve', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' });
            var blocs = [];
            for (var i = 0; i < 40; i++) {
                var bx = 166 + (i % 8) * 20, by = 56 + Math.floor(i / 8) * 22;
                blocs.push({ r: S('rect', { width: 16, height: 16, rx: 3, 'class': 'bloc-modele' }, svg), x: bx, y: by });
            }
            T(svg, 242, 186, '40 blocs du modèle', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var ramLibre = S('g', {}, svg);
            S('rect', { x: 166, y: 200, width: 152, height: 12, rx: 4, fill: '#1b2438' }, ramLibre);
            var ramBar = S('rect', { x: 166, y: 200, width: 152, height: 12, rx: 4, fill: '#ff8a8a' }, ramLibre);
            var tRam = T(ramLibre, 242, 230, '', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var lat = S('g', {}, svg);
            S('rect', { x: 356, y: 172, width: 102, height: 64, rx: 6, fill: '#0f2340', stroke: '#5ab8ff' }, lat);
            T(lat, 407, 196, 'latents de la', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            T(lat, 407, 212, 'fenêtre en cours', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            var poste = S('rect', { x: 381, y: 80, width: 52, height: 52, rx: 8, fill: 'none', stroke: 'rgba(255,196,107,.5)', 'stroke-dasharray': '4 3' }, svg);
            T(svg, 407, 150, 'bloc en calcul', { 'text-anchor': 'middle', 'class': 'st st-xs st-or' });
            var tCpt = T(svg, 240, 300, '', { 'text-anchor': 'middle', 'class': 'st st-b' });
            var tCpt2 = T(svg, 240, 320, '', { 'text-anchor': 'middle', 'class': 'st st-s' });
            var etat = {};
            return {
                phases: [
                    petit ? { a: 0, t: '<b>Le problème</b> : les fichiers à charger (modèle de 11 Go, encodeurs de texte et d\'image, VAE, trois LoRA) pèsent ensemble environ <b>cinq fois</b> la mémoire de la carte graphique de <b>4 Go</b>, et plus que les 14 Go de mémoire vive.' }
                          : { a: 0, t: '<b>Le problème</b> : même compressé, le modèle pèse <b>11 Go</b>, plus que les <b>' + vram + ' Go</b> de la carte graphique ; il faut y ajouter les encodeurs, le VAE et trois LoRA, avec ' + ram + ' Go de mémoire vive.' },
                    { a: .12, t: '<b>Au départ</b>, le modèle passe du disque à la mémoire vive. Elle déborde : Windows se sert d\'une partie du disque comme réserve, le <b>fichier d\'échange</b>.' },
                    { a: .3, t: '<b>Le déchargement</b> : le calcul se fait toujours sur la carte, mais seuls les morceaux utiles à l\'instant y passent, un bloc après l\'autre, puis laissent la place. Les latents de la fenêtre, eux, restent sur la carte.' },
                    petit ? { a: .86, t: '<b>Le prix</b> : d\'incessants allers-retours. Un pas sur une fenêtre de 33 images prend 85 à 89 s sur la carte de 4 Go (environ 26 s sur une carte de 8 Go). D\'où la règle : rien d\'autre ne tourne pendant un rendu.' }
                          : { a: .86, t: '<b>Le prix</b> : d\'incessants allers-retours, et une mémoire vive presque pleine. D\'où les règles : une étape = un programme qui se ferme pour rendre toute la mémoire, et rien d\'autre ne tourne pendant un rendu.' }
                ],
                rendre: function (p) {
                    var ch = seg(p, .12, .3);
                    blocs.forEach(function (b, i) {
                        var t = ease(U.clamp(ch * 1.6 - i / 40 * .6, 0, 1));
                        var x = U.lerp(70, b.x, t), y = U.lerp(80, b.y, t);
                        b.r.setAttribute('x', x); b.r.setAttribute('y', y);
                        b.r.style.opacity = t > 0 ? 1 : 0;
                        b.r.classList.remove('en-calcul');
                    });
                    echange.style.opacity = ch > .6 ? 1 : .2;
                    var libre = p < .12 ? 1 : U.lerp(1, .005, ch);
                    ramBar.setAttribute('width', Math.max(2, 152 * (1 - libre)));
                    tRam.textContent = p < .12 ? 'mémoire vive libre : beaucoup' : !petit && libre * ram < 1 ? 'libre : presque rien' : 'libre : ' + (libre * ram < .1 ? '0,07' : (libre * ram).toFixed(1).replace('.', ',')) + ' Go';
                    lat.style.opacity = p >= .3 ? 1 : .2;
                    etat.pas = 0; etat.bloc = 0;
                    if (p >= .3 && p < .86) {
                        var q = seg(p, .3, .86) * 80, pasN = Math.floor(q / 40), bi = Math.floor(q % 40), f = (q % 1);
                        var b = blocs[bi];
                        var t = f < .5 ? ease(f / .5) : ease((1 - f) / .5);
                        b.r.setAttribute('x', U.lerp(b.x, 399, t)); b.r.setAttribute('y', U.lerp(b.y, 98, t));
                        b.r.classList.add('en-calcul');
                        etat.pas = pasN + 1; etat.bloc = bi + 1;
                    }
                    tCpt.textContent = etat.pas ? 'Pas ' + etat.pas + ' (sur 6 à 8) · bloc ' + etat.bloc + ' / 40' : (p < .3 ? 'Chargement' : (petit ? 'Un pas ≈ 85 à 89 s sur la carte de 4 Go' : 'Le modèle passe sur la carte bloc par bloc'));
                    tCpt2.textContent = etat.pas ? 'à chaque pas, les blocs passent tour à tour sur la carte' : '';
                }
            };
        }
    };

    /* ===== Boucle de validation ===== */
    A['a-validation'] = {
        titre: 'Regarder avant de calculer : la boucle de validation',
        duree: 16,
        creer: function (scene, P) {
            var W = 480, Hh = 300;
            var svg = U.svg(scene, W, Hh, 'Boucle en cinq étapes, avec un retour en arrière en cas d\'échec.');
            var etapes = P.etapes || [['1 image', 'est-ce bien Mickey ?'], ['Extrait court', 'toute la chaîne'], ['Regard', 'à côté de la source'], ['Feu vert', 'extrait jugé bon'], ['Rendu complet', 'contrôlé par fenêtre']];
            var pos = [[20, 40], [180, 40], [340, 40], [340, 190], [180, 190]];
            var bx = [];
            etapes.forEach(function (e, i) {
                bx.push(U.boite(svg, pos[i][0], pos[i][1], 120, 64, e[0], i === 4 ? 'ok' : 'ia', e[1]));
            });
            U.fleche(svg, 142, 72, 178, 72); U.fleche(svg, 302, 72, 338, 72); U.fleche(svg, 400, 106, 400, 188); U.fleche(svg, 338, 222, 302, 222, 'fleche fleche-vert');
            var retour = S('path', { d: 'M360,106 C300,150 140,150 80,106', 'class': 'retour' }, svg);
            U.fleche(svg, 92, 116, 80, 106, 'fleche fleche-rouge');
            T(svg, 220, 152, 'si ça ne va pas : un seul réglage change, contre un témoin', { 'text-anchor': 'middle', 'class': 'st st-xs st-rouge' });
            var jeton = S('circle', { r: 8, 'class': 'point-actif' }, svg);
            var chemin = [[80, 72], [240, 72], [400, 72], [400, 222], [240, 222]];
            return {
                phases: [
                    { a: 0, t: '<b>Une seule image d\'abord</b> : est-ce bien Mickey, au bon endroit, à la bonne taille ?' },
                    { a: .2, t: '<b>Puis un extrait court passé par toute la chaîne</b> : 2 ou 3 fenêtres enchaînées, la retouche, l\'export. Une fenêtre isolée ne montre pas la dérive.' },
                    { a: .4, t: '<b>Le regard</b> : l\'extrait est vu en pleine taille, à côté de la source et de la photo. Si quelque chose cloche, on revient en arrière en ne changeant qu\'un réglage à la fois, comparé à un essai témoin.' },
                    { a: .6, t: '<b>Le feu vert</b> sur l\'extrait, avant de lancer des heures de calcul.' },
                    { a: .78, t: '<b>Le rendu complet</b>, contrôlé fenêtre par fenêtre. Le calcul est long, le regard est rapide : on regarde d\'abord.' }
                ],
                rendre: function (p) {
                    var k = Math.min(4, Math.floor(p * 5.1)), f = ease((p * 5.1) % 1 / .35);
                    bx.forEach(function (b, i) { b.classList.toggle('actif', i === k); b.style.opacity = i <= k ? 1 : .35; });
                    var a = chemin[Math.max(0, k - 1)], b = chemin[k];
                    jeton.setAttribute('cx', U.lerp(a[0], b[0], k ? f : 1)); jeton.setAttribute('cy', U.lerp(a[1], b[1], k ? f : 1));
                    retour.style.opacity = k === 2 ? 1 : .35;
                }
            };
        }
    };

    /* ===== Fondu ===== */
    A['a-fondu'] = {
        titre: 'Le fondu : passer d\'un morceau à l\'autre en douceur',
        duree: 12,
        creer: function (scene, P) {
            var W = 480, Hh = 230, n = P.images || 5;
            var svg = U.svg(scene, W, Hh, 'Deux morceaux qui se chevauchent, avec des poids croisés.');
            var x0 = 40, x1 = 440;
            S('rect', { x: x0, y: 40, width: 260, height: 26, rx: 5, fill: 'rgba(255,196,107,.25)', stroke: '#ffc46b' }, svg);
            T(svg, x0 + 8, 58, 'morceau A', { 'class': 'st st-s st-or' });
            S('rect', { x: 180, y: 76, width: 260, height: 26, rx: 5, fill: 'rgba(90,184,255,.25)', stroke: '#5ab8ff' }, svg);
            T(svg, 432, 94, 'morceau B', { 'text-anchor': 'end', 'class': 'st st-s st-cyan' });
            S('rect', { x: 180, y: 32, width: 120, height: 78, fill: 'none', stroke: '#fff', 'stroke-dasharray': '4 3' }, svg);
            T(svg, 240, 126, n + ' images communes', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            S('line', { x1: 180, y1: 150, x2: 300, y2: 200, stroke: '#ffc46b', 'stroke-width': 3 }, svg);
            S('line', { x1: 180, y1: 200, x2: 300, y2: 150, stroke: '#5ab8ff', 'stroke-width': 3 }, svg);
            T(svg, 172, 154, '100 %', { 'text-anchor': 'end', 'class': 'st st-xs' });
            T(svg, 172, 204, '0 %', { 'text-anchor': 'end', 'class': 'st st-xs' });
            T(svg, 310, 214, 'poids', { 'class': 'st st-xs' });
            var cur = S('line', { y1: 30, y2: 205, stroke: '#fff', 'stroke-width': 1.5 }, svg);
            var px = S('rect', { x: 360, y: 140, width: 60, height: 60, rx: 8 }, svg);
            T(svg, 390, 222, 'pixel mélangé', { 'text-anchor': 'middle', 'class': 'st st-xs' });
            return {
                phases: [{ a: 0, t: 'Sur les images communes, chaque pixel est un mélange : <b>le poids du morceau A décroît</b> pendant que <b>celui du morceau B croît</b>. Le passage se fait sans à-coup.' }],
                rendre: function (p) {
                    var x = U.lerp(150, 330, ease(p)); cur.setAttribute('x1', x); cur.setAttribute('x2', x);
                    var w = U.clamp((x - 180) / 120, 0, 1);
                    var c1 = [255, 196, 107], c2 = [90, 184, 255];
                    px.setAttribute('fill', 'rgb(' + c1.map(function (v, i) { return Math.round(U.lerp(v, c2[i], w)); }).join(',') + ')');
                }
            };
        }
    };
})();
