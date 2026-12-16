/* Generated from ria-anim-core.js by build_en.py (English version) — do not edit by hand. */
/* Réalisations IA — moteur des animations pédagogiques (SVG et canvas, sans bibliothèque).
   Chaque animation est une frise de phases : on peut la lire, la mettre en pause, la parcourir au curseur,
   ou sauter à une phase. Elle ne tourne que lorsqu'elle est visible à l'écran. */
(function () {
    'use strict';

    var NS = 'http://www.w3.org/2000/svg';
    var reduit = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var A = window.RIA_ANIMS = window.RIA_ANIMS || {};
    var U = window.RIA_U = {};

    /* ---------- Petits outils ---------- */
    U.S = function (tag, attrs, parent) {
        var e = document.createElementNS(NS, tag);
        if (attrs) for (var k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
        if (parent) parent.appendChild(e);
        return e;
    };
    U.H = function (tag, attrs, parent, texte) {
        var e = document.createElement(tag);
        if (attrs) for (var k in attrs) {
            if (k === 'class') e.className = attrs[k];
            else if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
        }
        if (texte !== undefined) e.textContent = texte;
        if (parent) parent.appendChild(e);
        return e;
    };
    U.T = function (parent, x, y, texte, attrs) {
        var a = { x: x, y: y, 'class': 'st' };
        if (attrs) for (var k in attrs) a[k] = attrs[k];
        var t = U.S('text', a, parent);
        t.textContent = texte;
        return t;
    };
    U.clamp = function (v, a, b) { return v < a ? a : (v > b ? b : v); };
    U.lerp = function (a, b, t) { return a + (b - a) * t; };
    U.ease = function (t) { t = U.clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    U.seg = function (p, a, b) { return U.clamp((p - a) / (b - a), 0, 1); };
    U.svg = function (parent, w, h, label) {
        var s = U.S('svg', { viewBox: '0 0 ' + w + ' ' + h, 'class': 'anim-svg', role: 'img' }, parent);
        if (label) s.setAttribute('aria-label', label);
        return s;
    };
    U.hasard = function (graine) {
        var s = graine || 1;
        return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    };
    U.vis = function (el, v) { el.style.opacity = v; };
    U.fleche = function (parent, x1, y1, x2, y2, cls) {
        var g = U.S('g', { 'class': cls || 'fleche' }, parent);
        U.S('line', { x1: x1, y1: y1, x2: x2, y2: y2 }, g);
        var ang = Math.atan2(y2 - y1, x2 - x1), L = 9;
        var p1 = (x2 - L * Math.cos(ang - .45)) + ',' + (y2 - L * Math.sin(ang - .45));
        var p2 = (x2 - L * Math.cos(ang + .45)) + ',' + (y2 - L * Math.sin(ang + .45));
        U.S('polygon', { points: x2 + ',' + y2 + ' ' + p1 + ' ' + p2 }, g);
        return g;
    };
    U.boite = function (parent, x, y, w, h, texte, cls, sous) {
        var g = U.S('g', { 'class': 'boite ' + (cls || '') }, parent);
        U.S('rect', { x: x, y: y, width: w, height: h, rx: 9 }, g);
        U.T(g, x + w / 2, y + (sous ? h / 2 - 4 : h / 2 + 6), texte, { 'text-anchor': 'middle', 'class': 'st st-b' });
        if (sous) U.T(g, x + w / 2, y + h / 2 + 16, sous, { 'text-anchor': 'middle', 'class': 'st st-s' });
        return g;
    };
    U.chargerImage = function (src, rappel) {
        var img = new Image();
        img.onload = function () { rappel(img); };
        img.src = src;
        return img;
    };

    /* ---------- Le chat dessiné (debout, comme dans les vidéos de danse) ----------
       Repère : pieds en (0,0), tête vers le haut (y négatifs), hauteur ≈ 105. */
    var PALETTES = {
        blanc: { corps: '#f1f2f5', trait: '#b9bfcc', plastron: '#ffffff', pattes: '#ffffff', oreille: '#f4b8c4', rayure: null },
        mickey: { corps: '#86765f', trait: '#3b3127', plastron: '#e9dfcf', pattes: '#f4efe6', oreille: '#c99a8a', rayure: '#2e261e' },
        roux: { corps: '#e08b3c', trait: '#8a4a17', plastron: '#f6d3a6', pattes: '#f6d3a6', oreille: '#f0a77c', rayure: '#a55a1d' },
        partenaire: { corps: '#f6f6f8', trait: '#b5bac6', plastron: '#ffffff', pattes: '#ffffff', oreille: '#f2b5c2', rayure: null },
        masque: { corps: '#1f4dff', trait: '#1f4dff', plastron: '#1f4dff', pattes: '#1f4dff', oreille: '#1f4dff', rayure: null },
        gris: { corps: '#b9c2cf', trait: '#7d8796', plastron: '#d7dde6', pattes: '#e5e9ef', oreille: '#c7ced8', rayure: '#7d8796' },
        argent: { corps: '#c3c8cf', trait: '#6f7680', plastron: '#e8ebef', pattes: '#f2f4f6', oreille: '#d5b9bd', rayure: '#5d636b' },
        contour: { corps: 'none', trait: '#9fdcff', plastron: 'none', pattes: 'none', oreille: 'none', rayure: null }
    };
    U.PALETTES = PALETTES;

    U.chat = function (parent, opts) {
        opts = opts || {};
        var pal = PALETTES[opts.robe || 'mickey'];
        var g = U.S('g', { 'class': 'chat' }, parent);
        var corpsG = U.S('g', {}, g);
        var sw = opts.robe === 'contour' ? 2.2 : 1.4;
        var dash = opts.robe === 'contour' ? '5 4' : null;
        function trait(e) { e.setAttribute('stroke', pal.trait); e.setAttribute('stroke-width', sw); if (dash) e.setAttribute('stroke-dasharray', dash); return e; }
        var queue = trait(U.S('path', { fill: 'none', 'stroke-linecap': 'round' }, corpsG));
        queue.setAttribute('stroke', opts.robe === 'contour' ? pal.trait : pal.corps);
        queue.setAttribute('stroke-width', opts.robe === 'contour' ? 2.2 : 6.5);
        var queueBout = null;
        if (pal.rayure) queueBout = U.S('path', { fill: 'none', stroke: pal.rayure, 'stroke-width': 6.5, 'stroke-linecap': 'round', 'stroke-dasharray': '3 7' }, corpsG);
        var jambes = [];
        [-1, 1].forEach(function (s) {
            var j = U.S('line', { x1: 6 * s, y1: -30, x2: 8 * s, y2: -3, 'stroke-linecap': 'round' }, corpsG);
            j.setAttribute('stroke', opts.robe === 'contour' ? pal.trait : pal.corps);
            j.setAttribute('stroke-width', opts.robe === 'contour' ? 2.2 : 10);
            var pied = U.S('ellipse', { cx: 9 * s, cy: -2, rx: 7, ry: 3.6, fill: pal.pattes }, corpsG); trait(pied);
            jambes.push({ j: j, pied: pied, s: s });
        });
        var corps = trait(U.S('ellipse', { cx: 0, cy: -46, rx: 15.5, ry: 22, fill: pal.corps }, corpsG));
        var plastron = U.S('ellipse', { cx: 0, cy: -50, rx: 8, ry: 14, fill: pal.plastron }, corpsG);
        var rayures = U.S('g', { stroke: pal.rayure || 'none', 'stroke-width': 2.4, fill: 'none', 'stroke-linecap': 'round' }, corpsG);
        if (pal.rayure) {
            ['M-15,-40 q4,-2 7,1', 'M-15,-32 q4,-2 8,1', 'M15,-40 q-4,-2 -7,1', 'M15,-32 q-4,-2 -8,1', 'M-14,-49 q3,-2 6,0', 'M14,-49 q-3,-2 -6,0'].forEach(function (d) { U.S('path', { d: d }, rayures); });
        }
        var bras = [];
        [-1, 1].forEach(function (s) {
            var b = U.S('g', {}, corpsG);
            var l = U.S('line', { x1: 0, y1: 0, x2: 0, y2: 21, 'stroke-linecap': 'round' }, b);
            l.setAttribute('stroke', opts.robe === 'contour' ? pal.trait : pal.corps);
            l.setAttribute('stroke-width', opts.robe === 'contour' ? 2.2 : 8);
            if (pal.rayure) U.S('line', { x1: 0, y1: 5, x2: 0, y2: 16, stroke: pal.rayure, 'stroke-width': 7, 'stroke-dasharray': '1.6 3.4', opacity: .8 }, b);
            var patte = trait(U.S('circle', { cx: 0, cy: 22, r: 4.6, fill: pal.pattes }, b));
            bras.push({ g: b, s: s, patte: patte });
        });
        var tete = U.S('g', {}, corpsG);
        [-1, 1].forEach(function (s) {
            trait(U.S('polygon', { points: (12.5 * s) + ',-5 ' + (10.5 * s) + ',-25 ' + (2 * s) + ',-12', fill: pal.corps }, tete));
            U.S('polygon', { points: (10.6 * s) + ',-8 ' + (9.6 * s) + ',-19 ' + (5 * s) + ',-12', fill: pal.oreille }, tete);
        });
        trait(U.S('circle', { cx: 0, cy: 0, r: 14, fill: pal.corps }, tete));
        if (pal.rayure) {
            U.S('path', { d: 'M-4,-13 l1,6 M0,-14 l0,7 M4,-13 l-1,6 M-14,1 q4,0 6,2 M14,1 q-4,0 -6,2', stroke: pal.rayure, 'stroke-width': 1.8, fill: 'none', 'stroke-linecap': 'round' }, tete);
        }
        var museau = U.S('ellipse', { cx: 0, cy: 6, rx: 6.5, ry: 4.5, fill: pal.plastron }, tete);
        var yeux = [];
        if (opts.robe !== 'masque' && opts.robe !== 'contour') {
            [-1, 1].forEach(function (s) {
                yeux.push(U.S('ellipse', { cx: 5.5 * s, cy: -1, rx: 2.6, ry: 3, fill: opts.robe === 'mickey' ? '#a8b98a' : '#7fb4d9' }, tete));
                U.S('ellipse', { cx: 5.5 * s, cy: -1, rx: .9, ry: 2.4, fill: '#1b1b1b' }, tete);
            });
            U.S('path', { d: 'M-1.6,4 L1.6,4 L0,6 Z', fill: '#d38b8b' }, tete);
        } else { museau.setAttribute('fill', pal.corps); }

        var etat = { x: 0, y: 0, s: 1 };
        function poser(t, extra) {
            extra = extra || {};
            var a = Math.sin(t * Math.PI * 2), b = Math.cos(t * Math.PI * 2);
            var bascule = (extra.bascule !== undefined ? extra.bascule : a * 6);
            corpsG.setAttribute('transform', 'rotate(' + bascule.toFixed(2) + ' 0 -3)');
            var bg = extra.brasG !== undefined ? extra.brasG : 150 + 30 * a;
            var bd = extra.brasD !== undefined ? extra.brasD : -150 + 30 * b;
            bras[0].g.setAttribute('transform', 'translate(-12,-60) rotate(' + bg.toFixed(1) + ')');
            bras[1].g.setAttribute('transform', 'translate(12,-60) rotate(' + bd.toFixed(1) + ')');
            var q = extra.queue !== undefined ? extra.queue : a;
            var dq = 'M10,-30 C' + (28 + 6 * q) + ',-28 ' + (34 + 10 * q) + ',-52 ' + (26 + 14 * q) + ',-70';
            queue.setAttribute('d', dq); if (queueBout) queueBout.setAttribute('d', dq);
            var penche = extra.tete !== undefined ? extra.tete : a * 8;
            tete.setAttribute('transform', 'translate(0,-79) rotate(' + penche.toFixed(1) + ')');
            jambes.forEach(function (j) {
                var lev = (j.s < 0 ? Math.max(0, a) : Math.max(0, -a)) * (extra.pas !== undefined ? extra.pas : 5);
                j.j.setAttribute('y2', (-3 - lev).toFixed(1));
                j.pied.setAttribute('cy', (-2 - lev).toFixed(1));
            });
        }
        function placer(x, y, s) {
            etat.x = x; etat.y = y; etat.s = s;
            g.setAttribute('transform', 'translate(' + x + ',' + y + ') scale(' + s + ')');
        }
        placer(opts.x || 0, opts.y || 0, opts.s || 1);
        poser(opts.t || 0);
        return { g: g, poser: poser, placer: placer, tete: tete, bras: bras };
    };

    /* Décors stylisés */
    U.decor = function (parent, genre, x, y, w, h) {
        var g = U.S('g', { 'class': 'decor' }, parent);
        var id = 'dg' + Math.floor(Math.random() * 1e9);
        var defs = U.S('defs', {}, g);
        var lg = U.S('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        var c = {
            palais: ['#2a1640', '#7a3b1e'], scene: ['#1b0d12', '#3a1414'], resto: ['#16102b', '#3b1f4d'],
            salon: ['#2b2420', '#4d3a2c'], nuit: ['#0b1020', '#1a2338'], blanc: ['#ffffff', '#ffffff'], noir: ['#000000', '#000000'],
            couloir: ['#3a3d45', '#5c5f66']
        }[genre] || ['#1a2030', '#2a3248'];
        U.S('stop', { offset: '0', 'stop-color': c[0] }, lg);
        U.S('stop', { offset: '1', 'stop-color': c[1] }, lg);
        U.S('rect', { x: x, y: y, width: w, height: h, fill: 'url(#' + id + ')' }, g);
        if (genre === 'palais') {
            for (var i = 0; i < 3; i++) {
                var ax = x + w * (0.18 + i * 0.32), aw = w * 0.2;
                U.S('path', { d: 'M' + (ax - aw / 2) + ',' + (y + h * .78) + ' V' + (y + h * .42) + ' Q' + ax + ',' + (y + h * .12) + ' ' + (ax + aw / 2) + ',' + (y + h * .42) + ' V' + (y + h * .78), fill: 'rgba(255,190,110,.13)', stroke: 'rgba(255,200,120,.55)', 'stroke-width': 2 }, g);
                U.S('circle', { cx: ax, cy: y + h * .25, r: 3.2, fill: '#ffc46b' }, g);
            }
            U.S('rect', { x: x, y: y + h * .78, width: w, height: h * .22, fill: 'rgba(80,30,20,.7)' }, g);
        } else if (genre === 'scene') {
            U.S('path', { d: 'M' + x + ',' + y + ' h' + w * .18 + ' q-' + w * .05 + ',' + h * .4 + ' 0,' + h * .8 + ' h-' + w * .18 + ' Z', fill: '#8e1b24' }, g);
            U.S('path', { d: 'M' + (x + w) + ',' + y + ' h-' + w * .18 + ' q' + w * .05 + ',' + h * .4 + ' 0,' + h * .8 + ' h' + w * .18 + ' Z', fill: '#8e1b24' }, g);
            U.S('polygon', { points: (x + w * .42) + ',' + y + ' ' + (x + w * .58) + ',' + y + ' ' + (x + w * .7) + ',' + (y + h * .8) + ' ' + (x + w * .3) + ',' + (y + h * .8), fill: 'rgba(255,236,190,.12)' }, g);
            U.S('rect', { x: x, y: y + h * .8, width: w, height: h * .2, fill: '#3b2416' }, g);
        } else if (genre === 'resto') {
            U.S('rect', { x: x, y: y + h * .62, width: w, height: h * .06, fill: '#ff5fd2', opacity: .7 }, g);
            U.S('rect', { x: x + w * .1, y: y + h * .1, width: w * .8, height: 3, fill: '#5ad8ff', opacity: .7 }, g);
            U.S('rect', { x: x, y: y + h * .68, width: w, height: h * .32, fill: '#24163a' }, g);
        } else if (genre === 'salon') {
            U.S('rect', { x: x + w * .62, y: y + h * .18, width: w * .22, height: h * .3, fill: 'rgba(255,230,180,.25)', stroke: 'rgba(255,230,180,.5)' }, g);
            U.S('rect', { x: x, y: y + h * .8, width: w, height: h * .2, fill: '#5a4030' }, g);
        }
        return g;
    };

    /* ---------- Le lecteur d'animation ---------- */
    var actives = [], tous = [];
    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) {
            var lec = en.target.__lecteur; if (!lec) return;
            lec.visible = en.isIntersecting && en.intersectionRatio > 0.3;
            if (lec.visible && !lec.pauseVoulue && !reduit) lec.jouer(); else if (!lec.visible) lec.suspendre();
        });
    }, { threshold: [0, 0.3, 0.6] }) : null;

    function Lecteur(conteneur, id, params, options) {
        var def = A[id];
        options = options || {};
        if (!def) { return null; }
        var self = this;
        this.def = def;
        var fig = this.fig = U.H('figure', { 'class': 'anim' + (options.mini ? ' anim-mini' : '') + (def.large ? ' anim-large' : '') }, conteneur);
        if (!options.sansTitre) {
            var tete = U.H('figcaption', { 'class': 'anim-tete' }, fig);
            U.H('span', { 'class': 'anim-badge', 'aria-hidden': 'true' }, tete, '▶ Animation');
            U.H('strong', {}, tete, (params && params.titre) || def.titre);
        }
        var scene = U.H('div', { 'class': 'anim-scene' }, fig);
        var leg = this.leg = U.H('p', { 'class': 'anim-legende', 'aria-live': 'polite' }, fig);
        var ctr = U.H('div', { 'class': 'anim-commandes' }, fig);
        var bJ = this.bJ = U.H('button', { type: 'button', 'class': 'anim-jouer', 'aria-label': 'Play the animation' }, ctr, '▶');
        var phasesEl = U.H('div', { 'class': 'anim-phases', role: 'group', 'aria-label': 'Animation steps' }, ctr);
        var curseur = this.curseur = U.H('input', { type: 'range', min: 0, max: 1000, value: 0, 'class': 'anim-curseur', 'aria-label': 'Move through the animation' }, ctr);
        this.extra = U.H('div', { 'class': 'anim-extra' }, fig);
        this.p = 0; this.enCours = false; this.pauseVoulue = false; this.visible = false; this.dernier = 0;
        this.inst = def.creer(scene, params || {}, this);
        this.duree = (this.inst.duree || def.duree || 14) * 1000;
        this.phases = this.inst.phases || def.phases || [];
        this.boutonsPhases = [];
        if (this.phases.length > 1) {
            this.phases.forEach(function (ph, i) {
                var b = U.H('button', { type: 'button', 'class': 'anim-phase', title: ph.t.replace(/<[^>]+>/g, ''), 'aria-label': 'Step ' + (i + 1) + ': ' + ph.t.replace(/<[^>]+>/g, '') }, phasesEl, String(i + 1));
                b.addEventListener('click', function () { self.aller(ph.a + 0.0005); self.pauseVoulue = false; self.jouer(); });
                self.boutonsPhases.push(b);
            });
        } else phasesEl.remove();
        bJ.addEventListener('click', function () {
            if (self.enCours) { self.pauseVoulue = true; self.suspendre(); }
            else { self.pauseVoulue = false; if (self.p >= 0.999) self.p = 0; self.jouer(); }
        });
        curseur.addEventListener('input', function () { self.pauseVoulue = true; self.suspendre(); self.aller(curseur.value / 1000); });
        fig.__lecteur = this;
        tous.push(this);
        this.aller(reduit ? (this.inst.pReduit !== undefined ? this.inst.pReduit : 0.999) : 0);
        if (io) io.observe(fig); else this.jouer();
    }
    Lecteur.prototype.aller = function (p) {
        this.p = U.clamp(p, 0, 1);
        try { this.inst.rendre(this.p); } catch (e) { if (window.console) console.error(e); }
        this.curseur.value = Math.round(this.p * 1000);
        var ph = null, k = -1;
        for (var i = 0; i < this.phases.length; i++) if (this.p >= this.phases[i].a - 1e-6) { ph = this.phases[i]; k = i; }
        var texte = (this.inst.legende && this.inst.legende(this.p)) || (ph ? ph.t : (this.inst.texte || this.def.texte || ''));
        if (this.leg.__t !== texte) { this.leg.innerHTML = String(texte).replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); this.leg.__t = texte; }
        this.boutonsPhases.forEach(function (b, i) { b.classList.toggle('actif', i === k); });
    };
    Lecteur.prototype.jouer = function () {
        if (this.enCours) return;
        this.enCours = true; this.bJ.textContent = '❚❚'; this.bJ.setAttribute('aria-label', 'Pause');
        this.dernier = performance.now();
        if (actives.indexOf(this) < 0) actives.push(this);
        boucle();
    };
    Lecteur.prototype.suspendre = function () {
        this.enCours = false; this.bJ.textContent = '▶'; this.bJ.setAttribute('aria-label', 'Play the animation');
        var i = actives.indexOf(this); if (i >= 0) actives.splice(i, 1);
    };
    Lecteur.prototype.redessiner = function () { this.aller(this.p); };
    Lecteur.prototype.oublier = function () {
        this.suspendre();
        if (io) io.unobserve(this.fig);
        var i = tous.indexOf(this); if (i >= 0) tous.splice(i, 1);
    };

    var rafEnCours = false;
    function boucle() {
        if (rafEnCours) return;
        rafEnCours = true;
        requestAnimationFrame(function pas(t) {
            if (!actives.length) { rafEnCours = false; return; }
            actives.slice().forEach(function (l) {
                if (!l.fig.isConnected) { l.oublier(); return; }
                var dt = Math.min(100, t - l.dernier); l.dernier = t;
                var np = l.p + dt / l.duree;
                if (np >= 1) {
                    if (l.inst.boucle === false) { l.aller(1); l.suspendre(); return; }
                    np = np % 1;
                }
                l.aller(np);
            });
            requestAnimationFrame(pas);
        });
    }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) actives.slice().forEach(function (l) { l.suspendre(); });
        else tous.slice().forEach(function (l) {
            if (!l.fig.isConnected) l.oublier();
            else if (l.visible && !l.pauseVoulue && !reduit) l.jouer();
        });
    });
    /* Arrête et oublie les animations d'une partie de page qu'on va retirer. */
    window.RIA_demonter = function (racine) {
        tous.slice().forEach(function (l) { if (!racine || racine.contains(l.fig)) l.oublier(); });
    };

    window.RIA_monter = function (conteneur, id, params, options) {
        if (!A[id]) return null;
        return new Lecteur(conteneur, id, params, options);
    };
    window.RIA_reduit = reduit;
})();
