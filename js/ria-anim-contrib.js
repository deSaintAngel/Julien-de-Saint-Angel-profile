/* Réalisations IA — animations de la section « Contribution » :
   une seule séance de ComfyUI ou un processus neuf par fenêtre, une étape par programme, tenir un long calcul. */
(function () {
    'use strict';
    var A = window.RIA_ANIMS, U = window.RIA_U, S = U.S, T = U.T, seg = U.seg, ease = U.ease, lerp = U.lerp, clamp = U.clamp;
    var C = { cyan: '#5ab8ff', clair: '#9fdcff', or: '#ffc46b', vert: '#6fe3a8', rouge: '#ff8a8a', fond: '#121a2b', piste: '#1b2438', bord: 'rgba(159,220,255,.35)' };

    /* Valeur par paliers : [[p, valeur], …], transitions adoucies entre deux paliers. */
    function cle(p, pts) {
        if (p <= pts[0][0]) return pts[0][1];
        for (var i = 1; i < pts.length; i++) if (p <= pts[i][0]) {
            var a = pts[i - 1], b = pts[i];
            return lerp(a[1], b[1], ease((p - a[0]) / ((b[0] - a[0]) || 1)));
        }
        return pts[pts.length - 1][1];
    }
    function op(el, v) { el.style.opacity = v; el.style.display = v <= 0.001 ? 'none' : ''; }
    function ecrire(parent, x, y, s, cls, ancre, taille) {
        var e = T(parent, x, y, s, { 'class': cls || 'st', 'text-anchor': ancre || 'start' });
        if (taille) e.style.fontSize = taille + 'px';
        return e;
    }
    function changer(el, texte, cls) {
        if (el.textContent !== texte) el.textContent = texte;
        if (cls !== undefined && el.getAttribute('class') !== cls) el.setAttribute('class', cls);
    }
    /* La version anglaise passe son titre dans P.tx : on l'affiche dans l'en-tête de la figure. */
    function titreTraduit(scene, P, TX) {
        if (P.tx && P.tx.titre && !P.titre && scene.parentNode) {
            var t = scene.parentNode.querySelector('.anim-tete strong');
            if (t) t.textContent = TX.titre;
        }
    }
    /* Jauge horizontale : libellé à gauche, barre au milieu, valeur à droite. */
    function jauge(parent, y, libelle) {
        var BX = 176, BW = 190;
        var g = S('g', {}, parent);
        ecrire(g, 10, y + 11, libelle, 'st st-s');
        S('rect', { x: BX, y: y, width: BW, height: 13, rx: 4, fill: C.piste, stroke: 'rgba(159,220,255,.25)', 'stroke-width': 1 }, g);
        var barre = S('rect', { x: BX, y: y, width: 0, height: 13, rx: 4, fill: C.cyan }, g);
        var val = ecrire(g, 490, y + 11, '', 'st st-s st-b', 'end');
        return {
            g: g,
            regler: function (f, couleur, texte, cls) {
                barre.setAttribute('width', (BW * clamp(f, 0, 1)).toFixed(1));
                barre.setAttribute('fill', couleur || C.cyan);
                changer(val, texte || '', 'st st-s st-b' + (cls ? ' ' + cls : ''));
            }
        };
    }
    function remplir(parent, x, y, w, h, rx) { return S('rect', { x: x, y: y, width: 0, height: h, rx: rx || 7, fill: 'rgba(90,184,255,.22)' }, parent); }
    function cadre(parent, x, y, w, h, rx) { return S('rect', { x: x, y: y, width: w, height: h, rx: rx || 7, fill: 'none', stroke: C.bord, 'stroke-width': 1.5 }, parent); }
    function trait(el, couleur, ep) { el.setAttribute('stroke', couleur); el.setAttribute('stroke-width', ep); }

    /* ===================================================================================================
       1. Une seule séance de ComfyUI, ou un processus neuf par fenêtre
       =================================================================================================== */
    A['a-co-memoire'] = {
        titre: 'Une seule séance de ComfyUI, ou un processus neuf par fenêtre',
        duree: 30,
        creer: function (scene, P) {
            P = P || {};
            var TX = Object.assign({
                titre: 'Une seule séance de ComfyUI, ou un processus neuf par fenêtre',
                aria: 'Deux rangées comparées. En haut, sept calculs soumis à la suite au même ComfyUI : un calcul sur deux sature la carte graphique de 4 Go, le septième plante, et le fichier d\'échange est monté jusqu\'à 16,8 Go. En bas, le calcul complet du palais oriental : le programme saute les 2 fenêtres déjà faites, puis lance un ComfyUI neuf pour chacune des 8 autres ; la mémoire revient à Windows entre deux fenêtres, et le fichier d\'échange ne dépasse pas 6,0 Go.',
                seance: 'Une seule séance de ComfyUI',
                seanceSous: '7 calculs soumis à la suite',
                passe: 'passe', sature: 'saturé', plante: 'plante',
                durees: ['12 min 57 s', '140 s', '11 min 41 s', '59 s', '11 min 39 s', '60 s', ''],
                carte: 'carte graphique · 4 Go',
                ram: 'mémoire vive · 14 Go',
                echange: 'fichier d\'échange',
                enCalcul: 'en calcul',
                poidsRestes: 'poids restés',
                pleine: 'pleine',
                videe: 'vidée',
                plantage: 'plantage',
                presquePleine: 'presque pleine',
                enHausse: 'en hausse',
                echangeMax: '16,8 Go',
                libre: 'libre ≈ 0,2 Go',
                rendue: 'rendue',
                rendu: 'rendu',
                echangeFen: '≤ 6,0 Go',
                msgRestes: 'des poids restent sur la carte',
                msgDecharge: 'saturée : ComfyUI décharge tout lui-même',
                msgCrash: '« access violation » en chargeant l\'encodeur de texte',
                neuf: 'Un ComfyUI neuf pour chaque fenêtre',
                neufSous: 'palais oriental : 10 fenêtres',
                msgLance: 'un ComfyUI neuf démarre en arrière-plan',
                msgArret: 'l\'ancien ComfyUI est arrêté : mémoire rendue à Windows',
                msgRelance: '5 s plus tard, un ComfyUI neuf démarre',
                fenetre: 'fenêtre',
                msgDeja: 'fenêtres 1 et 2 déjà faites : sautées',
                msgFin: '10 fenêtres · 7 505 s de calcul (≈ 2 h 05 min)',
                capA: 'au plantage',
                capB: 'pendant chaque fenêtre',
                ph1: '<b>Une même séance de ComfyUI.</b> Le 1er calcul passe en 12 min 57 s, mais des poids du modèle restent ensuite sur la carte graphique de 4 Go.',
                ph2: '<b>Le calcul suivant sature la carte dès le premier pas.</b> ComfyUI décharge alors tout lui-même, et le 3e calcul passe.',
                ph3: '<b>Le cycle se répète</b> : un calcul sur deux sature. Au 7e, ComfyUI plante (« access violation ») en chargeant l\'encodeur de texte ; le fichier d\'échange est monté jusqu\'à 16,8 Go.',
                ph4: '<b>Piloter ComfyUI de l\'extérieur.</b> Le programme d\'enchaînement saute les fenêtres déjà faites (ici les 2 premières) ; avant chacune des autres, il arrête l\'ancien ComfyUI, attend 5 s, puis en lance un neuf.',
                ph5: '<b>Un processus arrêté rend toute sa mémoire à Windows</b> : rien ne s\'accumule d\'une fenêtre à l\'autre. Pendant le calcul, la mémoire vive libre tombe vers 0,2 Go ; le fichier d\'échange plafonne entre 5,5 et 6,0 Go.',
                ph6: '<b>Les 8 autres fenêtres passent l\'une après l\'autre</b>, chacune avec un ComfyUI neuf. Le premier essai sature encore 6 fois sur 8 : la boucle de réessai le rattrape. Les 10 fenêtres du palais totalisent 7 505 s de calcul.'
            }, P.tx || {});
            titreTraduit(scene, P, TX);

            var W = 500, H = 394;
            var svg = U.svg(scene, W, H, TX.aria);
            var ECH_MAX = 18;   /* échelle de la jauge du fichier d'échange, en Go */

            /* ---- Haut : une seule séance ---- */
            var gA = S('g', {}, svg);
            ecrire(gA, 10, 20, TX.seance, 'st st-b');
            ecrire(gA, 490, 20, TX.seanceSous, 'st st-s', 'end');
            var CALC = [
                { t: 'ok', s: .02, e: .12 }, { t: 'sat', s: .16, e: .2 }, { t: 'ok', s: .23, e: .31 },
                { t: 'sat', s: .34, e: .365 }, { t: 'ok', s: .375, e: .42 }, { t: 'sat', s: .43, e: .45 }, { t: 'crash', s: .46, e: .49 }
            ];
            var boitesA = CALC.map(function (c, i) {
                var x = 8 + i * 69, y = 30, w = 66, h = 60;
                var g = S('g', {}, gA);
                S('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: C.fond }, g);
                var prog = remplir(g, x, y, w, h, 8);
                var cd = cadre(g, x, y, w, h, 8);
                ecrire(g, x + w / 2, y + 18, String(i + 1), 'st st-b', 'middle', 14);
                var etat = ecrire(g, x + w / 2, y + 37, '', 'st st-b', 'middle', 13);
                var duree = ecrire(g, x + w / 2, y + 53, '', 'st st-xs', 'middle');
                return { g: g, prog: prog, cd: cd, etat: etat, duree: duree, w: w, c: c };
            });
            var msgA = ecrire(gA, 10, 112, '', 'st st-s');
            var capA = ecrire(gA, 490, 112, TX.capA, 'st st-xs', 'end');
            var jA = [jauge(gA, 124, TX.carte), jauge(gA, 148, TX.ram), jauge(gA, 172, TX.echange)];

            S('line', { x1: 10, y1: 200, x2: 490, y2: 200, 'class': 'axe' }, svg);

            /* ---- Bas : un ComfyUI neuf par fenêtre ---- */
            var gB = S('g', {}, svg);
            ecrire(gB, 10, 226, TX.neuf, 'st st-b');
            ecrire(gB, 490, 226, TX.neufSous, 'st st-s', 'end');
            /* palais : fenêtres 1 et 2 déjà faites (sautées par le programme), 8 autres lancées chacune avec un ComfyUI neuf */
            var FEN = [{ deja: true }, { deja: true }];
            FEN.push({ arret: null, rel: [.585, .605], calc: [.605, .67] });
            FEN.push({ arret: [.68, .7], rel: [.7, .73], calc: [.73, .815] });
            for (var i = 4; i < 10; i++) {
                var b = .83 + (i - 4) * .024;
                FEN.push({ arret: [b, b + .005], rel: [b + .005, b + .009], calc: [b + .009, b + .022] });
            }
            var boitesB = FEN.map(function (f, i) {
                var x = 18 + i * 47, y = 238, w = 42, h = 48;
                var g = S('g', {}, gB);
                S('rect', { x: x, y: y, width: w, height: h, rx: 7, fill: C.fond }, g);
                var prog = remplir(g, x, y, w, h, 7);
                var bande = S('rect', { x: x + 3, y: y + 3, width: w - 6, height: 6, rx: 3, fill: C.or }, g);
                var cd = cadre(g, x, y, w, h, 7);
                ecrire(g, x + w / 2, y + 22, String(i + 1), 'st st-b', 'middle', 14);
                var coche = ecrire(g, x + w / 2, y + 41, '✓', 'st st-b st-vert', 'middle', 15);
                return { g: g, prog: prog, bande: bande, cd: cd, coche: coche, w: w, f: f };
            });
            var msgB = ecrire(gB, 10, 308, '', 'st st-s');
            var capB = ecrire(gB, 490, 308, TX.capB, 'st st-xs', 'end');
            var jB = [jauge(gB, 320, TX.carte), jauge(gB, 344, TX.ram), jauge(gB, 368, TX.echange)];

            function etatA(p) {
                if (p >= CALC[6].e) return 'crash';
                var r = 'avant';
                for (var k = 0; k < CALC.length; k++) {
                    var c = CALC[k];
                    if (p >= c.s && p < c.e) return c.t === 'ok' ? 'ok' : (c.t === 'sat' ? 'sat' : 'charge7');
                    if (p >= c.e) r = c.t === 'ok' ? 'apresOk' : 'apresSat';
                }
                return r;
            }
            var KC = [[.02, 0], [.035, .85], [.12, .85], [.13, .45], [.16, .45], [.175, 1], [.2, 1], [.212, 0], [.23, 0], [.245, .85], [.31, .85], [.32, .45],
                      [.34, .45], [.35, 1], [.365, 1], [.37, 0], [.375, 0], [.385, .85], [.42, .85], [.425, .45], [.43, .45], [.437, 1], [.45, 1], [.455, 0]];
            var KE = [[.02, .1], [.12, .28], [.2, .38], [.31, .52], [.365, .6], [.42, .7], [.45, .78], [.49, 16.8 / ECH_MAX]];

            /* état d'une fenêtre du bas : 'avant', 'arret', 'rel', 'calc', 'fait' */
            function etatB(f, p) {
                if (f.deja) return p >= .545 ? 'deja' : 'avant';
                if (f.arret && p >= f.arret[0] && p < f.arret[1]) return 'arret';
                if (p < f.rel[0]) return 'avant';
                if (p < f.rel[1]) return 'rel';
                if (p < f.calc[1]) return 'calc';
                return 'fait';
            }

            return {
                phases: [
                    { a: 0, t: TX.ph1 }, { a: .155, t: TX.ph2 }, { a: .33, t: TX.ph3 },
                    { a: .54, t: TX.ph4 }, { a: .675, t: TX.ph5 }, { a: .825, t: TX.ph6 }
                ],
                pReduit: .999,
                rendre: function (p) {
                    /* ---- Haut ---- */
                    op(gA, cle(p, [[.54, 1], [.56, .45], [.975, .45], [.99, 1]]));
                    boitesA.forEach(function (b) {
                        var c = b.c, f = seg(p, c.s, c.e);
                        if (p < c.s) {
                            b.g.style.opacity = .35; b.prog.setAttribute('width', 0); trait(b.cd, C.bord, 1.5);
                            changer(b.etat, ''); changer(b.duree, '');
                        } else if (p < c.e) {
                            b.g.style.opacity = 1;
                            var lg = c.t === 'ok' ? f : Math.min(f * 2.5, .3);
                            b.prog.setAttribute('width', (b.w * lg).toFixed(1));
                            b.prog.setAttribute('fill', c.t !== 'ok' && f > .45 ? 'rgba(255,138,138,.3)' : 'rgba(90,184,255,.22)');
                            trait(b.cd, c.t !== 'ok' && f > .45 ? C.rouge : C.or, 2.5);
                            changer(b.etat, '…', 'st st-b st-or'); changer(b.duree, '');
                        } else {
                            b.g.style.opacity = 1;
                            b.prog.setAttribute('width', b.w);
                            b.prog.setAttribute('fill', c.t === 'ok' ? 'rgba(111,227,168,.16)' : 'rgba(255,138,138,.2)');
                            trait(b.cd, c.t === 'ok' ? C.vert : C.rouge, c.t === 'crash' ? 3 : 2);
                            changer(b.etat, c.t === 'ok' ? TX.passe : (c.t === 'sat' ? TX.sature : TX.plante), 'st st-b ' + (c.t === 'ok' ? 'st-vert' : 'st-rouge'));
                            changer(b.duree, TX.durees[CALC.indexOf(c)] || '');
                        }
                    });
                    var ea = etatA(p);
                    if (ea === 'apresOk') changer(msgA, TX.msgRestes, 'st st-s st-cyan');
                    else if (ea === 'sat' || ea === 'apresSat') changer(msgA, TX.msgDecharge, 'st st-s st-rouge');
                    else if (ea === 'crash') changer(msgA, TX.msgCrash, 'st st-s st-b st-rouge');
                    else changer(msgA, '', 'st st-s');
                    op(capA, ea === 'crash' ? 1 : 0);
                    var nc = cle(p, KC);
                    var vc = { avant: ['', ''], ok: [TX.enCalcul, 'st-cyan'], apresOk: [TX.poidsRestes, 'st-cyan'], sat: [TX.pleine, 'st-rouge'],
                               apresSat: [TX.videe, ''], charge7: [TX.videe, ''], crash: [TX.plantage, 'st-rouge'] }[ea];
                    jA[0].regler(nc, ea === 'sat' ? C.rouge : C.cyan, vc[0], vc[1]);
                    jA[1].regler(p < .02 ? 0 : cle(p, [[.02, .3], [.06, .96]]), C.cyan, p < .02 ? '' : TX.presquePleine, '');
                    jA[2].regler(p < .02 ? 0 : cle(p, KE), ea === 'crash' ? C.rouge : C.cyan,
                                 p < .02 ? '' : (ea === 'crash' ? TX.echangeMax : TX.enHausse), ea === 'crash' ? 'st-rouge' : '');

                    /* ---- Bas ---- */
                    op(gB, cle(p, [[.53, .3], [.55, 1]]));
                    var actif = -1, etAct = 'avant';
                    boitesB.forEach(function (b, k) {
                        var e = etatB(b.f, p);
                        if (e !== 'avant' && e !== 'deja') { actif = k; etAct = e; }
                        b.g.style.opacity = e === 'avant' || e === 'arret' ? .35 : (e === 'deja' ? .7 : 1);
                        op(b.bande, e === 'rel' ? 1 : 0);
                        op(b.coche, e === 'fait' || e === 'deja' ? 1 : 0);
                        if (e === 'calc') {
                            var f = seg(p, b.f.calc[0], b.f.calc[1]);
                            b.prog.setAttribute('width', (b.w * f).toFixed(1)); b.prog.setAttribute('fill', 'rgba(90,184,255,.22)');
                            trait(b.cd, C.or, 2.5);
                        } else if (e === 'fait' || e === 'deja') {
                            b.prog.setAttribute('width', b.w); b.prog.setAttribute('fill', 'rgba(111,227,168,.16)');
                            trait(b.cd, C.vert, 2);
                        } else if (e === 'rel') {
                            b.prog.setAttribute('width', 0); trait(b.cd, C.or, 2.5);
                        } else {
                            b.prog.setAttribute('width', 0); trait(b.cd, C.bord, 1.5);
                        }
                    });
                    /* niveaux des jauges du bas */
                    var lc = 0, lr = 0, le = 0, txt = ['', '', ''], cl = ['', '', ''];
                    var SW = 6.0 / ECH_MAX;
                    if (actif >= 0) {
                        var F = FEN[actif];
                        /* la fenêtre active est « fait » si elle est terminée et que la suivante n'a pas commencé */
                        if (etAct === 'calc' || etAct === 'fait') {
                            var r = ease(seg(p, F.calc[0], F.calc[0] + (F.calc[1] - F.calc[0]) * .2));
                            lc = .85 * r; lr = .97 * r; le = SW * r;
                            txt = [TX.enCalcul, TX.libre, TX.echangeFen]; cl = ['st-cyan', '', 'st-vert'];
                        } else if (etAct === 'arret') {
                            var d = 1 - ease(seg(p, F.arret[0], F.arret[0] + (F.arret[1] - F.arret[0]) * .7));
                            lc = .85 * d; lr = .97 * d; le = SW * d;
                            txt = [TX.videe, TX.rendue, TX.rendu]; cl = ['st-vert', 'st-vert', 'st-vert'];
                        } else if (etAct === 'rel') {
                            txt = [TX.videe, TX.rendue, TX.rendu]; cl = ['st-vert', 'st-vert', 'st-vert'];
                        }
                    }
                    jB[0].regler(lc, C.cyan, txt[0], cl[0]);
                    jB[1].regler(lr, C.cyan, txt[1], cl[1]);
                    jB[2].regler(le, C.vert, txt[2], cl[2]);
                    op(capB, p >= .975 ? 1 : 0);
                    if (p >= .975) changer(msgB, TX.msgFin, 'st st-s st-b st-vert');
                    else if (actif < 0) changer(msgB, p >= .545 ? TX.msgDeja : '', p >= .545 ? 'st st-s st-vert' : 'st st-s');
                    else if (etAct === 'arret') changer(msgB, TX.msgArret, 'st st-s st-vert');
                    else if (etAct === 'rel') changer(msgB, FEN[actif].arret ? TX.msgRelance : TX.msgLance, 'st st-s st-or');
                    else changer(msgB, TX.fenetre + ' ' + (actif + 1) + ' / 10', 'st st-s st-cyan');
                }
            };
        }
    };

    /* ===================================================================================================
       2. Une étape, un programme
       =================================================================================================== */
    A['a-co-orchestre'] = {
        titre: 'Une étape, un programme',
        duree: 30,
        creer: function (scene, P) {
            P = P || {};
            var TX = Object.assign({
                titre: 'Une étape, un programme',
                aria: 'Les sept étapes de la chaîne du palais oriental s\'allument tour à tour. Chacune est un programme à part : il démarre, lit les dossiers déjà écrits, charge ses modèles un par un, écrit son dossier numéroté, puis se ferme et rend sa mémoire à Windows. La génération relance un ComfyUI neuf pour chaque fenêtre.',
                entete: 'Palais oriental : sept étapes, l\'une après l\'autre',
                etapes: [
                    ['Préparer la vidéo', '16 images/s, interface effacée · sans IA', '0_source/'],
                    ['Masque et profondeur', 'SAM 2.1, puis Depth Anything V2', '1_mouvement/'],
                    ['Décor', 'Juggernaut XL, par ComfyUI', '2_decor/'],
                    ['Photo de référence', 'SAM 2.1 : Mickey détouré, queue greffée', '2_personnage/'],
                    ['Contrôle du cadrage', 'centrage du chat, profondeur du décor', '3_controle/'],
                    ['Génération par fenêtres', 'SCAIL-2 14B, par ComfyUI', '4_scail/'],
                    ['Livraison', '1080 × 1920, 16 → 32 images/s · sans IA', '5_livraison/']
                ],
                lit: ['lit la vidéo d\'origine', 'lit 0_source/', 'aucun dossier : le décor part d\'un texte', 'lit une photo de Mickey',
                      'lit 1_mouvement/ et le décor', 'lit la vidéo, le masque, le décor, la photo, le contrôle', 'lit 4_scail/ et le son de 0_source/'],
                charge: ['aucun modèle d\'IA : traitement d\'image', 'charge SAM 2.1, puis Depth Anything V2', 'ComfyUI charge Juggernaut XL', 'charge SAM 2.1',
                         'charge Depth Anything V2 (profondeur du décor)', 'un ComfyUI neuf par fenêtre, avec SCAIL-2', 'aucun modèle d\'IA : assemblage'],
                cycle: ['démarre', 'lit', 'charge', 'écrit', 'se ferme'],
                demarre: 'le programme démarre',
                ecrit: 'écrit ',
                ferme: 'se ferme : sa mémoire revient à Windows',
                fenetre: 'fenêtre',
                comfyNeuf: 'ComfyUI neuf',
                carte: 'carte graphique · 4 Go',
                ram: 'mémoire vive · 14 Go',
                occupee: 'occupée',
                nonUtilisee: 'non utilisée',
                rendue: 'rendue',
                libre: 'libre ≈ 0,2 Go',
                fin: 'sept dossiers numérotés, dans l\'ordre de la chaîne',
                ph1: '<b>Une étape, un programme.</b> La chaîne du palais oriental compte sept étapes, lancées l\'une après l\'autre, chacune par son propre programme (deux pour la photo de référence). La première prépare la vidéo, sans IA.',
                ph2: '<b>Démarrer, lire, charger, écrire, se fermer.</b> Le programme du masque lit 0_source, charge SAM 2.1 puis Depth Anything V2, écrit 1_mouvement et se ferme : toute sa mémoire revient à Windows.',
                ph3: '<b>Chaque programme lit les dossiers déjà écrits</b> et écrit le sien : décor (Juggernaut XL), photo de référence (SAM 2.1), puis contrôle du cadrage, qui lit le masque et le décor et calcule la profondeur du décor (Depth Anything V2).',
                ph4: '<b>La génération pousse la règle plus loin</b> : un ComfyUI neuf par fenêtre, et non plus un seul pour toute l\'étape. Elle lit cinq dossiers et écrit ses fenêtres dans 4_scail.',
                ph5: '<b>La livraison</b> assemble les fenêtres en 1080 × 1920, à 32 images par seconde, sans IA. La règle vient des vidéos précédentes : la fin d\'un processus est la seule libération fiable de la mémoire vive sous Windows.'
            }, P.tx || {});
            titreTraduit(scene, P, TX);

            var W = 500, H = 432;
            var svg = U.svg(scene, W, H, TX.aria);
            ecrire(svg, 10, 18, TX.entete, 'st st-s');

            var SLOT = [[.015, .12], [.12, .24], [.24, .32], [.32, .4], [.4, .48], [.5, .8], [.8, .9]];
            var LIT = [[], [0], [], [], [1, 2], [0, 1, 2, 3, 4], [5, 0]];
            var LC = [0, .55, .55, .45, .3, .9, 0], LR = [.2, .4, .45, .35, .3, .97, .25];
            var NF = 10;
            var lignes = TX.etapes.map(function (e, k) {
                var y = 28 + k * 42, h = 38;
                var g = S('g', {}, svg);
                S('rect', { x: 8, y: y, width: 300, height: h, rx: 8, fill: C.fond }, g);
                var cd = cadre(g, 8, y, 300, h, 8);
                ecrire(g, 18, y + 15, e[0], 'st st-b', 'start', 13.5);
                ecrire(g, 18, y + 32, e[1], 'st st-s', 'start', 12);
                var fl = U.fleche(g, 312, y + h / 2, 332, y + h / 2, 'fleche');
                var gc = S('g', {}, svg);
                var puce = S('rect', { x: 336, y: y + 7, width: 110, height: 24, rx: 6, fill: '#10291e', stroke: C.vert, 'stroke-width': 1.5 }, gc);
                var tp = ecrire(gc, 391, y + 23, e[2], 'st st-mono', 'middle', 12.5);
                var fant = S('rect', { x: 336, y: y + 7, width: 110, height: 24, rx: 6, fill: 'none', stroke: 'rgba(159,220,255,.25)', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, svg);
                var lu = S('rect', { x: 333, y: y + 4, width: 116, height: 30, rx: 8, fill: 'none', stroke: C.clair, 'stroke-width': 2.5 }, svg);
                var etat = ecrire(svg, 476, y + 25, '', 'st st-b st-vert', 'middle', 15);
                return { g: g, cd: cd, fl: fl, gc: gc, puce: puce, tp: tp, fant: fant, lu: lu, etat: etat };
            });

            var gCy = S('g', {}, svg), puces = [];
            TX.cycle.forEach(function (c, i) {
                var x = 18 + i * 94;
                var r = S('rect', { x: x, y: 332, width: 88, height: 26, rx: 13, fill: C.fond, stroke: C.bord, 'stroke-width': 1.5 }, gCy);
                var t = ecrire(gCy, x + 44, 350, c, 'st st-b', 'middle', 13);
                puces.push({ r: r, t: t });
            });
            var detail = ecrire(svg, 250, 378, '', 'st st-s', 'middle');
            var jC = jauge(svg, 388, TX.carte), jR = jauge(svg, 412, TX.ram);

            /* sous-étape d'un programme : 0 démarre, 1 lit, 2 charge, 3 écrit, 4 se ferme */
            function sous(k, f) {
                if (k === 5) return f < .06 ? 0 : (f < .14 ? 1 : (f < .92 ? 2 : 4));
                return f < .14 ? 0 : (f < .3 ? 1 : (f < .55 ? 2 : (f < .8 ? 3 : 4)));
            }

            return {
                phases: [
                    { a: 0, t: TX.ph1 }, { a: .12, t: TX.ph2 }, { a: .24, t: TX.ph3 }, { a: .49, t: TX.ph4 }, { a: .8, t: TX.ph5 }
                ],
                pReduit: .999,
                rendre: function (p) {
                    var actif = -1, f = 0;
                    SLOT.forEach(function (s, k) { if (p >= s[0] && p < s[1]) { actif = k; f = seg(p, s[0], s[1]); } });
                    var sk = actif >= 0 ? sous(actif, f) : -1;
                    var nFen = 0, qFen = 0;
                    if (actif === 5 && sk === 2) { var q = seg(f, .14, .92) * NF; nFen = Math.min(NF, Math.floor(q) + 1); qFen = q - Math.floor(q); }
                    if (actif === 5 && sk === 4) nFen = NF;
                    lignes.forEach(function (L, k) {
                        var fait = p >= SLOT[k][1], enCours = k === actif;
                        L.g.style.opacity = fait || enCours ? 1 : .4;
                        trait(L.cd, enCours ? C.or : (fait ? C.vert : C.bord), enCours ? 3 : (fait ? 2 : 1.5));
                        var ecritK = fait || (enCours && (k === 5 ? sk >= 2 && (nFen > 1 || qFen > .7) : sk >= 3));
                        op(L.gc, ecritK ? 1 : 0); op(L.fant, ecritK ? 0 : 1);
                        var luK = actif >= 0 && (sk === 1 || sk === 2) && LIT[actif].indexOf(k) >= 0 && p >= SLOT[k][1];
                        op(L.lu, luK ? 1 : 0);
                        var compteur = enCours && k === 5 && nFen > 0;
                        L.etat.setAttribute('x', compteur ? 497 : 476);
                        L.etat.setAttribute('text-anchor', compteur ? 'end' : 'middle');
                        L.etat.style.fontSize = compteur ? '13px' : '15px';
                        if (compteur) changer(L.etat, nFen + ' / ' + NF, 'st st-b st-or');
                        else if (fait) changer(L.etat, '✓', 'st st-b st-vert');
                        else if (enCours) changer(L.etat, '●', 'st st-b st-or');
                        else changer(L.etat, '');
                        if (k === 5 && fait) changer(L.etat, '✓', 'st st-b st-vert');
                    });
                    /* bande des sous-étapes */
                    var sAff = sk;
                    if (actif === 5 && sk === 2) sAff = qFen < .12 ? 0 : (qFen < .7 ? 2 : 3);
                    op(gCy, actif >= 0 ? 1 : .35);
                    puces.forEach(function (pc, i) {
                        var on = i === sAff, passe = actif >= 0 && i < sAff;
                        pc.r.setAttribute('fill', on ? '#2a1f0c' : (passe ? '#0e2a1e' : C.fond));
                        trait(pc.r, on ? C.or : (passe ? C.vert : C.bord), on ? 2.5 : 1.5);
                        pc.t.setAttribute('class', 'st st-b' + (on ? ' st-or' : (passe ? ' st-vert' : '')));
                    });
                    /* ligne de détail */
                    if (actif < 0) {
                        if (p >= .9) changer(detail, TX.fin, 'st st-s st-b st-vert');
                        else changer(detail, '', 'st st-s');
                    } else if (actif === 5 && sk === 2) {
                        changer(detail, TX.fenetre + ' ' + nFen + ' / ' + NF + ' · ' + (qFen < .12 ? TX.comfyNeuf : (qFen < .7 ? 'SCAIL-2' : TX.ecrit + TX.etapes[5][2])), 'st st-s ' + (qFen < .12 ? 'st-or' : 'st-cyan'));
                    } else {
                        var t = [TX.demarre, TX.lit[actif], TX.charge[actif], TX.ecrit + TX.etapes[actif][2], TX.ferme][sk];
                        changer(detail, t, 'st st-s' + (sk === 4 ? ' st-vert' : (sk === 1 ? ' st-cyan' : '')));
                    }
                    /* jauges */
                    var lc = 0, lr = 0, vc = '', vr = '', cc = '', cr = '';
                    if (actif >= 0) {
                        var k = actif;
                        if (k === 5 && sk === 2) {
                            var mt = qFen < .12 ? 0 : (qFen < .9 ? ease(seg(qFen, .12, .3)) : 1 - ease(seg(qFen, .9, 1)));
                            lc = LC[5] * mt; lr = LR[5] * mt;
                            vc = mt > 0 ? TX.occupee : TX.rendue; vr = mt > 0 ? TX.libre : TX.rendue;
                            cc = mt > 0 ? 'st-cyan' : 'st-vert'; cr = mt > 0 ? '' : 'st-vert';
                        } else if (sk === 2 || sk === 3) {
                            var m = k === 5 ? 1 : ease(seg(f, .3, .45));
                            lc = LC[k] * m; lr = LR[k] * m;
                            vc = LC[k] ? TX.occupee : TX.nonUtilisee; vr = TX.occupee;
                            cc = LC[k] ? 'st-cyan' : ''; cr = 'st-cyan';
                        } else if (sk === 4) {
                            var dsc = k === 5 ? 0 : 1 - ease(seg(f, .8, .9));
                            lc = LC[k] * dsc; lr = LR[k] * dsc;
                            vc = LC[k] ? TX.rendue : TX.nonUtilisee; vr = TX.rendue; cc = LC[k] ? 'st-vert' : ''; cr = 'st-vert';
                        } else {
                            lr = .06; vc = ''; vr = '';
                        }
                    }
                    jC.regler(lc, C.cyan, vc, cc);
                    jR.regler(lr, C.cyan, vr, cr);
                }
            };
        }
    };

    /* ===================================================================================================
       3. Tenir un long calcul : reprise et réessais
       =================================================================================================== */
    A['a-co-reprise'] = {
        titre: 'Tenir un long calcul',
        duree: 32,
        creer: function (scene, P) {
            P = P || {};
            var TX = Object.assign({
                titre: 'Tenir un long calcul',
                aria: 'Une file de dix fenêtres calculées une à une. Un arrêt survient en cours de route ; à la relance, les fenêtres qui ont leur fichier de fin sont sautées et le calcul reprend à la bonne. Détail : jusqu\'à quatre essais par fenêtre, avec un ComfyUI neuf aux essais 1 et 3. Bilan des trois calculs complets sur 4 Go : palais, 2 fenêtres sur 8 passées au 1er essai et 6 au 2e ; restaurant, 2 sur 14 et 12 ; scène, 1 sur 13 et 12.',
                prog: 'Programme d\'enchaînement',
                fenetre: 'fenêtre',
                arret: 'arrêt',
                relance: 'relance du programme',
                fini: '10 fenêtres faites',
                docLegende: 'fichier de fin',
                msgFin1: 'chaque fenêtre terminée écrit son fichier de fin',
                msgArret: 'arrêt : plantage ou quatre essais épuisés',
                msgSaute: 'fichier de fin présent : fenêtre sautée',
                msgReprise: 'pas de fichier de fin : reprise ici',
                legende: '1er essai saturé, passé au 2e',
                detailTitre: 'Une fenêtre : jusqu\'à quatre essais',
                detailTitre2: 'Si l\'essai 2 échoue aussi',
                essai: 'essai',
                comfyNeuf: 'ComfyUI neuf',
                memeSeance: 'même séance',
                sature: 'saturé',
                passe: 'passe',
                echec: 'échec',
                dureeSat: '≈ 105 s',
                dureeOk: '≈ 12 min',
                msgEcrit: 'fichier de fin écrit : fenêtre suivante',
                arretChaine: 'quatre échecs : la chaîne s\'arrête',
                bilanTitre: 'Trois calculs complets sur 4 Go',
                bilanSous: 'fenêtres par essai',
                bilanLignes: ['palais (8)', 'restaurant (14)', 'scène (13)'],
                bilanLeg: ['passée au 1er essai', 'saturée, passée au 2e'],
                ph1: '<b>Un long calcul, fenêtre après fenêtre.</b> Le programme d\'enchaînement les lance une à une ; chaque fenêtre terminée écrit un fichier de fin.',
                ph2: '<b>Un arrêt en cours de route</b> : ComfyUI qui plante, ou quatre essais épuisés. Ce qui est fini reste sur le disque. La mise en veille de Windows, elle, suspend le calcul (environ 4 h perdues sur un extrait du restaurant) : un petit programme tient désormais le PC éveillé.',
                ph3: '<b>Relancer le même programme suffit.</b> Les fenêtres qui ont leur fichier de fin sont sautées (✓) ; le calcul reprend à la première qui n\'en a pas.',
                ph4: '<b>Essai 1, avec un ComfyUI neuf.</b> Il sature souvent dès le premier pas ; ComfyUI décharge alors tout lui-même, et l\'essai 2, lancé aussitôt dans la même séance, passe (30 fois sur 30 dans les trois calculs complets).',
                ph5: '<b>Si l\'essai 2 échoue aussi</b>, ComfyUI est relancé pour l\'essai 3, puis l\'essai 4 suit dans la même séance. Après quatre échecs, la chaîne s\'arrête, et la relance reprendra à cette fenêtre.',
                ph6: '<b>Les trois calculs complets sur la carte de 4 Go</b> : 30 fenêtres sur 35 saturent au 1er essai, et toutes passent au 2e. Un essai saturé coûte 89 à 194 s (≈ 105 s en médiane), une fenêtre réussie environ 12 min.'
            }, P.tx || {});
            titreTraduit(scene, P, TX);

            var W = 500, H = 404;
            var svg = U.svg(scene, W, H, TX.aria);
            ecrire(svg, 10, 18, TX.prog, 'st st-b');
            var statut = ecrire(svg, 490, 18, '', 'st st-s st-b', 'end');

            /* ---- La file de fenêtres ---- */
            var POINT = [0, 0, 1, 1, 1, 0, 1, 1, 1, 0];   /* fenêtres dont le 1er essai sature (rangée de démonstration) */
            var fens = [];
            for (var i = 0; i < 10; i++) {
                var x = 13 + i * 48, y = 28, w = 42, h = 50;
                var g = S('g', {}, svg);
                S('rect', { x: x, y: y, width: w, height: h, rx: 7, fill: C.fond }, g);
                var prog = remplir(g, x, y, w, h, 7);
                var cd = cadre(g, x, y, w, h, 7);
                ecrire(g, x + w / 2, y + 19, String(i + 1), 'st st-b', 'middle', 14);
                var sym = ecrire(g, x + w / 2, y + 41, '', 'st st-b', 'middle', 16);
                var pt = S('circle', { cx: x + w - 7, cy: y + 7, r: 4, fill: C.rouge }, g);
                /* fichier de fin : petite feuille au coin plié */
                var cx = x + w / 2, dy = 84;
                var doc = S('path', { d: 'M' + (cx - 6) + ',' + dy + ' h8 l4,4 v12 h-12 Z', fill: 'none', stroke: 'rgba(159,220,255,.3)', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, svg);
                fens.push({ g: g, prog: prog, cd: cd, sym: sym, pt: pt, doc: doc, w: w, x: x });
            }
            var scan = S('rect', { x: 0, y: 24, width: 50, height: 80, rx: 9, fill: 'none', stroke: C.or, 'stroke-width': 2.5 }, svg);
            var msg = ecrire(svg, 250, 124, '', 'st st-s', 'middle');
            var gLeg = S('g', {}, svg);
            S('circle', { cx: 150, cy: 120, r: 4, fill: C.rouge }, gLeg);
            ecrire(gLeg, 160, 124, TX.legende, 'st st-s');
            var gDocLeg = S('g', {}, svg);
            S('path', { d: 'M14,113 h8 l4,4 v12 h-12 Z', fill: 'rgba(111,227,168,.3)', stroke: C.vert, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, gDocLeg);
            ecrire(gDocLeg, 32, 125, TX.docLegende, 'st st-xs');

            /* ---- Détail des essais ---- */
            var gD = S('g', {}, svg);
            S('line', { x1: 10, y1: 136, x2: 490, y2: 136, 'class': 'axe' }, gD);
            var dTitre = ecrire(gD, 10, 158, TX.detailTitre, 'st st-b');
            var essais = [];
            for (var j = 0; j < 4; j++) {
                var ex = 12 + j * 122, neuf = j % 2 === 0;
                var gp = S('g', {}, gD);
                var pr = S('rect', { x: ex, y: 168, width: 108, height: 20, rx: 10, fill: neuf ? '#2a1f0c' : C.fond, stroke: neuf ? C.or : C.bord, 'stroke-width': 1.5 }, gp);
                ecrire(gp, ex + 54, 182, neuf ? TX.comfyNeuf : TX.memeSeance, 'st st-b ' + (neuf ? 'st-or' : 'st-cyan'), 'middle', 12);
                var gb = S('g', {}, gD);
                S('rect', { x: ex, y: 194, width: 108, height: 58, rx: 8, fill: C.fond }, gb);
                var ep = remplir(gb, ex, 194, 108, 58, 8);
                var ec = cadre(gb, ex, 194, 108, 58, 8);
                ecrire(gb, ex + 54, 212, TX.essai + ' ' + (j + 1), 'st st-b', 'middle', 13);
                var es = ecrire(gb, ex + 54, 231, '', 'st st-b', 'middle', 13);
                var ed = ecrire(gb, ex + 54, 246, '', 'st st-s', 'middle', 12);
                if (j < 3) U.fleche(gD, ex + 110, 223, ex + 121, 223, 'fleche');
                essais.push({ gp: gp, gb: gb, ep: ep, ec: ec, es: es, ed: ed });
            }
            var dMsg = ecrire(gD, 250, 272, '', 'st st-s', 'middle');

            /* ---- Bilan ---- */
            var gBi = S('g', {}, svg);
            S('line', { x1: 10, y1: 284, x2: 490, y2: 284, 'class': 'axe' }, gBi);
            ecrire(gBi, 10, 304, TX.bilanTitre, 'st st-b');
            ecrire(gBi, 490, 304, TX.bilanSous, 'st st-s', 'end');
            /* fenêtres passées au 1er essai / au 2e (journaux des trois calculs complets) */
            var BIL = [[2, 6], [2, 12], [1, 12]], BX = 130, PX = 22;
            var barres = BIL.map(function (v, k) {
                var y = 314 + k * 22;
                ecrire(gBi, 12, y + 12, TX.bilanLignes[k], 'st st-s');
                S('rect', { x: BX, y: y, width: PX * 14, height: 15, rx: 4, fill: C.piste }, gBi);
                var r1 = S('rect', { x: BX, y: y, width: 0, height: 15, rx: 3, fill: C.vert }, gBi);
                var r2 = S('rect', { x: BX, y: y, width: 0, height: 15, rx: 3, fill: C.or }, gBi);
                var t1 = ecrire(gBi, BX, y + 12, '', 'st st-s st-b st-sombre', 'middle');
                var t2 = ecrire(gBi, BX, y + 12, '', 'st st-s st-b st-sombre', 'middle');
                return { r1: r1, r2: r2, t1: t1, t2: t2, v: v };
            });
            S('rect', { x: BX, y: 381, width: 12, height: 10, rx: 2, fill: C.vert }, gBi);
            ecrire(gBi, BX + 17, 390, TX.bilanLeg[0], 'st st-xs');
            S('rect', { x: BX + 150, y: 381, width: 12, height: 10, rx: 2, fill: C.or }, gBi);
            ecrire(gBi, BX + 167, 390, TX.bilanLeg[1], 'st st-xs');

            /* état d'une fenêtre de la file */
            function etatFen(i, p) {
                var e = { prog: 0, fond: 'rgba(90,184,255,.22)', bord: C.bord, ep: 1.5, sym: '', cs: '', point: false, doc: false, op: .4 };
                function fait() { e.prog = 1; e.fond = 'rgba(111,227,168,.16)'; e.bord = C.vert; e.ep = 2; e.sym = '✓'; e.cs = 'st-vert'; e.doc = true; e.op = 1; }
                function calc(a, b, deb) { e.prog = lerp(deb || 0, 1, seg(p, a, b)); e.bord = C.or; e.ep = 2.5; e.op = 1; }
                if (i === 0) { if (p >= .065) fait(); else if (p >= .02) calc(.02, .065); }
                else if (i === 1) { if (p >= .115) fait(); else if (p >= .07) calc(.07, .115); }
                else if (i === 2) {
                    if (p >= .585) { fait(); e.point = true; }
                    else if (p >= .505) { calc(.505, .58); e.point = true; }
                    else if (p >= .49) { e.prog = .06; e.fond = 'rgba(255,138,138,.25)'; e.bord = C.or; e.ep = 2.5; e.op = 1; e.point = true; }
                    else if (p >= .47) { e.prog = .06 * seg(p, .47, .49); e.bord = C.or; e.ep = 2.5; e.op = 1; }
                    else if (p >= .3) { e.op = .5; }
                    else if (p >= .17) { e.prog = .45 * (1 - ease(seg(p, .19, .23))); e.fond = 'rgba(255,138,138,.3)'; e.bord = C.rouge; e.ep = 3; e.sym = '✗'; e.cs = 'st-rouge'; e.op = 1; }
                    else if (p >= .12) { e.prog = .45 * seg(p, .12, .17); e.bord = C.or; e.ep = 2.5; e.op = 1; }
                } else {
                    var b = .83 + (i - 3) * .02;
                    if (p >= b + .018) { fait(); e.point = !!POINT[i]; }
                    else if (p >= b) { calc(b, b + .018); e.point = !!POINT[i] && seg(p, b, b + .018) > .3; }
                }
                return e;
            }
            function courant(p) {
                if (p < .065) return p >= .02 ? 0 : -1;
                if (p < .115) return p >= .07 ? 1 : -1;
                if (p < .17) return p >= .12 ? 2 : -1;
                if (p < .31) return -1;
                if (p < .335) return 0;
                if (p < .36) return 1;
                if (p < .585) return 2;
                if (p >= .83 && p < .97) return 3 + Math.min(6, Math.floor((p - .83) / .02));
                return -1;
            }

            return {
                phases: [
                    { a: 0, t: TX.ph1 }, { a: .15, t: TX.ph2 }, { a: .3, t: TX.ph3 },
                    { a: .45, t: TX.ph4 }, { a: .66, t: TX.ph5 }, { a: .82, t: TX.ph6 }
                ],
                pReduit: .999,
                rendre: function (p) {
                    /* file */
                    fens.forEach(function (F, k) {
                        var e = etatFen(k, p);
                        F.g.style.opacity = e.op;
                        F.prog.setAttribute('width', (F.w * clamp(e.prog, 0, 1)).toFixed(1));
                        F.prog.setAttribute('fill', e.fond);
                        trait(F.cd, e.bord, e.ep);
                        changer(F.sym, e.sym, 'st st-b ' + e.cs);
                        op(F.pt, e.point ? 1 : 0);
                        var scanne = p >= .31 && p < .36 && courant(p) === k;
                        F.doc.setAttribute('fill', e.doc ? (scanne ? 'rgba(255,196,107,.45)' : 'rgba(111,227,168,.3)') : 'none');
                        F.doc.setAttribute('stroke', e.doc ? (scanne ? C.or : C.vert) : 'rgba(159,220,255,.3)');
                    });
                    var c = courant(p);
                    op(scan, c >= 0 ? 1 : 0);
                    if (c >= 0) scan.setAttribute('x', fens[c].x - 4);
                    /* message sous la file */
                    op(gLeg, p >= .835 ? 1 : 0);
                    op(gDocLeg, p >= .065 ? 1 : 0);
                    if (p >= .17 && p < .3) changer(msg, TX.msgArret, 'st st-s st-b st-rouge');
                    else if (p >= .31 && p < .36) changer(msg, TX.msgSaute, 'st st-s st-or');
                    else if (p >= .36 && p < .45) changer(msg, TX.msgReprise, 'st st-s st-b st-or');
                    else if (p >= .065 && p < .17) changer(msg, TX.msgFin1, 'st st-s st-vert');
                    else changer(msg, '', 'st st-s');
                    /* statut */
                    if (p >= .97) changer(statut, TX.fini, 'st st-s st-b st-vert');
                    else if (p >= .17 && p < .3) changer(statut, TX.arret, 'st st-s st-b st-rouge');
                    else if (p >= .3 && p < .45) changer(statut, TX.relance, 'st st-s st-b st-or');
                    else if (p >= .45 && p < .6) changer(statut, TX.fenetre + ' 3 · ' + TX.essai + ' ' + (p < .5 ? 1 : 2), 'st st-s st-b st-or');
                    else if (c >= 0) changer(statut, TX.fenetre + ' ' + (c + 1), 'st st-s st-b st-cyan');
                    else changer(statut, '', 'st st-s st-b');

                    /* détail des essais */
                    op(gD, cle(p, [[.44, .3], [.46, 1], [.82, 1], [.84, .4]]));
                    changer(dTitre, p >= .66 ? TX.detailTitre2 : TX.detailTitre, 'st st-b' + (p >= .66 ? ' st-rouge' : ''));
                    var D = [
                        { neuf: .455, deb: .47, fin: .49, res: 'sat' },
                        { neuf: .5, deb: .505, fin: .58, res: p >= .67 ? 'echec' : 'ok' },
                        { neuf: .69, deb: .7, fin: .72, res: 'echec' },
                        { neuf: .73, deb: .735, fin: .755, res: 'echec' }
                    ];
                    essais.forEach(function (E, k) {
                        var d = D[k];
                        var cache = p < .45 || (k >= 2 && p < .66);
                        E.gp.style.opacity = cache ? .35 : (p >= d.neuf ? 1 : .35);
                        E.gb.style.opacity = cache ? .35 : (p >= d.deb ? 1 : .35);
                        if (cache || p < d.deb) {
                            E.ep.setAttribute('width', 0); trait(E.ec, C.bord, 1.5); changer(E.es, ''); changer(E.ed, '');
                        } else if (p < d.fin && !(k === 1 && p >= .67)) {
                            E.ep.setAttribute('width', (108 * seg(p, d.deb, d.fin)).toFixed(1)); E.ep.setAttribute('fill', 'rgba(90,184,255,.22)');
                            trait(E.ec, C.or, 2.5); changer(E.es, '…', 'st st-b st-or'); changer(E.ed, '');
                        } else {
                            var ok = d.res === 'ok';
                            E.ep.setAttribute('width', 108); E.ep.setAttribute('fill', ok ? 'rgba(111,227,168,.16)' : 'rgba(255,138,138,.2)');
                            trait(E.ec, ok ? C.vert : C.rouge, 2);
                            changer(E.es, ok ? TX.passe : (d.res === 'sat' ? TX.sature : TX.echec), 'st st-b ' + (ok ? 'st-vert' : 'st-rouge'));
                            changer(E.ed, ok ? TX.dureeOk : (d.res === 'sat' ? TX.dureeSat : ''), 'st st-s');
                        }
                    });
                    if (p >= .765) changer(dMsg, TX.arretChaine, 'st st-s st-b st-rouge');
                    else if (p >= .59 && p < .66) changer(dMsg, TX.msgEcrit, 'st st-s st-vert');
                    else changer(dMsg, '', 'st st-s');

                    /* bilan */
                    op(gBi, cle(p, [[.82, .3], [.835, 1]]));
                    var gb = ease(seg(p, .84, .9));
                    barres.forEach(function (B) {
                        var w1 = PX * B.v[0] * gb, w2 = PX * B.v[1] * gb;
                        B.r1.setAttribute('width', w1.toFixed(1));
                        B.r2.setAttribute('x', (BX + w1).toFixed(1));
                        B.r2.setAttribute('width', w2.toFixed(1));
                        B.t1.setAttribute('x', (BX + w1 / 2).toFixed(1));
                        B.t2.setAttribute('x', (BX + w1 + w2 / 2).toFixed(1));
                        changer(B.t1, gb > .95 ? String(B.v[0]) : '');
                        changer(B.t2, gb > .95 ? String(B.v[1]) : '');
                    });
                }
            };
        }
    };
})();
