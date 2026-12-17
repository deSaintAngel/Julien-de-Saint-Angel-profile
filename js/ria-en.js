/* Generated from ria.js by build_en.py (English version) — do not edit by hand. */
/* Réalisations IA — affichage de la page : accueil (vidéos, cours, lexique) et un article par vidéo.
   Contenu : js/ria-contenu.js (window.RIA_CONTENU). Animations : js/ria-anim-*.js (window.RIA_monter). */
(function () {
    'use strict';
    var C = window.RIA_CONTENU;
    if (!C) return;
    var LEX = C.lexique, VIDS = C.videos, ANIMS = window.RIA_ANIMS || {};
    var parId = {};
    VIDS.forEach(function (v) { parId[v.id] = v; });
    var chapParId = {};
    C.cours.forEach(function (c, i) { c.num = i + 1; chapParId[c.id] = c; });
    var familleTitre = {};
    C.familles.forEach(function (f) { familleTitre[f.id] = f.titre; });
    var TITRE_PAGE = document.title;
    var vueAccueil = document.getElementById('vue-accueil');
    var vueArticle = document.getElementById('vue-article');
    var survol = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- notions (fiches complètes), références, liens automatiques : js/ria-notions*.js ---------- */
    var N = window.RIA_NOTIONS || { refs: [], termes: {}, intro: null };
    var TXT = {"badgeSchema": "Diagram", "references": "References", "toutesRefs": "All the references on this page →", "voirLexique": "View in the illustrated glossary", "coursLib": "Explained in the course: ", "ouLib": "Where it appears:", "etape": " · step ", "refFond": "Foundational reference", "refOutil": "Model, software or documentation", "refApport": "In these videos", "dp": ":", "lireSource": "Open the source", "notionsLiees": "Concepts:", "videosLiees": "Videos:", "voirBiblio": "View in the list of references", "fiche": "Full illustrated entry →", "vueEnsemble": "Overview", "refsTitre": "References", "refsIntro": " papers, models and tools the method is built on. Throughout the page, words with a dotted underline open the entry for that concept, with its diagram and its references; each reference below links back to the concepts it explains.", "refsFond": "Foundational references", "refsFondIntro": "The scientific papers behind the concepts and methods used.", "refsOutils": "Models, software and documentation", "refsOutilsIntro": "The model files, programs and documentation actually used.", "refsAutres": "Other", "coursRefs": "The sources of this course, and those of each video, are gathered in the list of <a href=\"#references\">references</a>.", "boutonRefs": "References", "ficheRef": "Reference entry"};
    var REFS = {}, refParLien = {};
    function normLien(u) { return String(u || '').replace(/^https?:\/\/(www\.)?/, '').replace(/[\/#]+$/, '').toLowerCase(); }
    (N.refs || []).forEach(function (r) { REFS[r.id] = r; refParLien[normLien(r.lien)] = r.id; });
    /* Alias : formes exactes d'une notion ; leur première apparition dans chaque paragraphe devient un lien. */
    var aliasId = {};
    Object.keys(N.termes || {}).forEach(function (id) {
        if (!LEX[id]) return;
        (N.termes[id].alias || []).forEach(function (a) {
            var exact = a && a.charAt(0) === '=';  /* « =forme » : telle quelle, sans variante à majuscule */
            if (exact) a = a.slice(1);
            if (!a || a.length < 2) return;
            (exact ? [a] : [a, a.charAt(0).toUpperCase() + a.slice(1)]).forEach(function (f) { f = echap(f); if (!(f in aliasId)) aliasId[f] = id; });
        });
    });
    var formes = Object.keys(aliasId).sort(function (a, b) { return b.length - a.length; });
    var RX_ALIAS = formes.length ? new RegExp(formes.map(function (f) { return f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('|'), 'g') : null;
    var LETTRE = /[0-9A-Za-zÀ-ÖØ-öø-ÿŒœ_]/;

    /* ---------- outils ---------- */
    function el(tag, attrs, parent, html) {
        var e = document.createElement(tag);
        if (attrs) for (var k in attrs) {
            if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue;
            if (k === 'class') e.className = attrs[k]; else if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
        }
        if (html !== undefined && html !== null) e.innerHTML = html;
        if (parent) parent.appendChild(e);
        return e;
    }
    function echap(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
            .replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    }
    /* Texte balisé → liens : [[id|mot]] fiche d'un terme, [[c:id|texte]] chapitre du cours, [[r:id|texte]] référence ;
       puis liens automatiques (alias) sur la première apparition de chaque notion dans le paragraphe. */
    var RX_BALISE = /\[\[(?:([a-z]):)?([a-z0-9-]+)\|([^\]]+)\]\]/g;
    function lienBalise(p, id, mot) {
        mot = echap(mot);
        if (!p) return LEX[id] ? '<a class="terme" href="#t-' + id + '" data-terme="' + id + '">' + mot + '</a>' : mot;
        if (p === 'c') return (chapParId[id] || id === 'intro') ? '<a class="lien-chap" href="#c-' + id + '">' + mot + '</a>' : mot;
        if (p === 'r') return REFS[id] ? '<a class="lien-ref" href="#r-' + id + '" data-ref="' + id + '">' + mot + '</a>' : mot;
        return mot;
    }
    function auto(h, deja) {
        if (!RX_ALIAS || !h) return h;
        return h.replace(RX_ALIAS, function (m, pos, tout) {
            var id = aliasId[m];
            if (!id || deja[id]) return m;
            var av = tout.charAt(pos - 1), ap = tout.charAt(pos + m.length);
            if ((av && LETTRE.test(av)) || (ap && LETTRE.test(ap)) || av === '-' || ap === '-') return m;
            deja[id] = 1;
            return '<a class="terme auto" href="#t-' + id + '" data-terme="' + id + '">' + m + '</a>';
        });
    }
    function balise(s, exclure) {
        s = String(s == null ? '' : s);
        var deja = {}, out = '', i = 0, m;
        if (exclure) deja[exclure] = 1;
        s.replace(RX_BALISE, function (x, p, id) { if (!p) deja[id] = 1; return x; });
        RX_BALISE.lastIndex = 0;
        while ((m = RX_BALISE.exec(s))) {
            out += auto(echap(s.slice(i, m.index)), deja) + ((!m[1] && exclure && m[2] === exclure) ? echap(m[3]) : lienBalise(m[1], m[2], m[3]));
            i = RX_BALISE.lastIndex;
        }
        return out + auto(echap(s.slice(i)), deja);
    }
    function para(parent, texte, cls, exclure) { return el('p', cls ? { 'class': cls } : null, parent, balise(texte, exclure)); }
    function titreAnim(v) {
        var d = ANIMS[v.anim];
        return (v.params && v.params.titre) || (d && d.titre) || 'Animation';
    }
    function ratioNum(r) {
        var m = String(r || '9 / 16').split('/');
        var a = parseFloat(m[0]), b = parseFloat(m[1]);
        return a && b ? a / b : 9 / 16;
    }

    /* ---------- animations montées à l'approche ---------- */
    var attente = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) {
            if (en.isIntersecting) { attente.unobserve(en.target); monterMaintenant(en.target); }
        });
    }, { rootMargin: '500px 0px' }) : null;
    function monterMaintenant(place) {
        if (place.__monte) return;
        place.__monte = true;
        var v = place.__visuel;
        window.RIA_monter(place, v.anim, v.params || {}, place.__options || {});
        place.classList.add('monte');
    }
    function placeAnim(parent, v, options) {
        var place = el('div', { 'class': 'anim-place' }, parent);
        place.__visuel = v; place.__options = options;
        if (attente) attente.observe(place); else monterMaintenant(place);
        return place;
    }
    function figureImage(parent, v) {
        var f = el('figure', { 'class': 'ria-image' }, parent);
        var b = el('button', { type: 'button', 'class': 'ria-image-zoom', 'aria-label': 'Enlarge the image' }, f);
        el('img', { src: v.image, alt: v.legende || '', loading: 'lazy', decoding: 'async' }, b);
        if (v.legende) el('figcaption', null, f, balise(v.legende));
        b.addEventListener('click', function () { ouvrirVisionneuse(v.image, v.legende); });
        return f;
    }
    function visuel(parent, v, options) {
        if (!v) return null;
        if (v.anim) return placeAnim(parent, v, options);
        if (v.image) return figureImage(parent, v);
        return null;
    }
    /* Plusieurs visuels : onglets, un seul affiché à la fois. */
    function visuels(parent, liste) {
        liste = (liste || []).filter(Boolean);
        if (!liste.length) return;
        var bloc = el('div', { 'class': 'visuels' }, parent);
        var zone;
        if (liste.length > 1) {
            var onglets = el('div', { 'class': 'onglets', role: 'tablist', 'aria-label': 'Illustrations for this step' }, bloc);
            var nImg = 0, nbImg = liste.filter(function (v) { return v.image; }).length;
            var boutons = liste.map(function (v, i) {
                var lib = v.anim ? '▶ ' + titreAnim(v) : '▣ Image' + (nbImg > 1 ? ' ' + (++nImg) : '');
                var b = el('button', { type: 'button', role: 'tab', 'class': 'onglet' + (v.anim ? ' onglet-anim' : ''), 'aria-selected': i === 0 ? 'true' : 'false', title: v.image ? (v.legende || '') : null }, onglets);
                b.textContent = lib;
                b.addEventListener('click', function () { choisir(i); });
                return b;
            });
            zone = el('div', { 'class': 'visuels-zone', role: 'tabpanel' }, bloc);
            var choisir = function (i) {
                if (window.RIA_demonter) window.RIA_demonter(zone);
                zone.innerHTML = '';
                boutons.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
                visuel(zone, liste[i]);
            };
            choisir(0);
        } else {
            visuel(bloc, liste[0]);
        }
    }

    /* ---------- visionneuse d'image ---------- */
    var visio = el('div', { 'class': 'visionneuse', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Enlarged image' }, document.body);
    var visioImg = el('img', { alt: '' }, visio);
    var visioLeg = el('p', null, visio);
    el('button', { type: 'button', 'class': 'visionneuse-fermer', 'aria-label': 'Close' }, visio, '×');
    visio.addEventListener('click', function () { visio.hidden = true; document.body.classList.remove('fige'); });
    function ouvrirVisionneuse(src, leg) {
        visioImg.src = src; visioImg.alt = leg || ''; visioLeg.innerHTML = leg ? balise(leg) : '';
        visio.hidden = false; document.body.classList.add('fige');
    }

    /* ---------- fiche d'un terme (panneau) ---------- */
    var panneau = document.getElementById('terme-panneau');
    var corps = document.getElementById('terme-corps');
    var voile = document.getElementById('terme-voile');
    var dernierFocus = null;
    function schemaFig(parent, sc, exclure) {
        var f = el('figure', { 'class': 'anim terme-schema' }, parent);
        el('figcaption', { 'class': 'anim-tete' }, f, '<span class="anim-badge" aria-hidden="true">▣ ' + TXT.badgeSchema + '</span>' + (sc.titre ? '<strong>' + echap(sc.titre) + '</strong>' : ''));
        el('div', { 'class': 'schema-svg' }, f, sc.svg);
        if (sc.legende) el('p', { 'class': 'anim-legende' }, f, balise(sc.legende, exclure));
        return f;
    }
    function metaRef(r) { return echap([r.auteurs, r.annee, r.lieu].filter(Boolean).join(' · ')); }
    function refItem(ol, r, complet) {
        var li = el('li', complet ? { id: 'r-' + r.id, 'class': 'ref-entree' } : null, ol);
        el('p', { 'class': 'ref-titre' }, li, '<a href="' + echap(r.lien) + '" target="_blank" rel="noopener">' + echap(r.titre) + '</a> <span>' + metaRef(r) + '</span>');
        if (r.resume) el('p', { 'class': 'ref-role' }, li, balise(r.resume));
        if (complet && r.apport) el('p', { 'class': 'ref-apport' }, li, '<b>' + TXT.refApport + TXT.dp + '</b> ' + balise(r.apport));
        if (complet) {
            var ts = (r.termes || []).filter(function (id) { return LEX[id]; });
            if (ts.length || (r.videos || []).length) {
                var pz = el('p', { 'class': 'puces ref-puces' }, li);
                if (ts.length) { el('span', { 'class': 'puces-lib' }, pz, TXT.notionsLiees); ts.forEach(function (id) { puceTerme(pz, id); }); }
                (r.videos || []).forEach(function (v) { if (parId[v]) el('a', { href: '#v/' + v, 'class': 'puce-video' }, pz, echap(parId[v].titre)); });
            }
        }
        return li;
    }
    function vider() {
        if (window.RIA_demonter) window.RIA_demonter(corps);
        corps.innerHTML = '';
    }
    function montrer() {
        if (panneau.hidden) dernierFocus = document.activeElement;
        panneau.hidden = false; voile.hidden = false;
        document.body.classList.add('terme-ouvert');
        requestAnimationFrame(function () { panneau.classList.add('ouvert'); });
        panneau.scrollTop = 0; corps.scrollTop = 0;
        document.getElementById('terme-fermer').focus({ preventScroll: true });
        /* La fiche ouverte est visible : ses animations démarrent tout de suite, sans attendre le détecteur de visibilité. */
        setTimeout(function () {
            [].forEach.call(corps.querySelectorAll('.anim-place'), function (p) { if (attente) attente.unobserve(p); monterMaintenant(p); });
        }, 0);
    }
    function ouvrirTerme(id) {
        var t = LEX[id];
        if (!t) return;
        var nt = (N.termes || {})[id] || {};
        vider();
        el('span', { 'class': 'terme-famille' }, corps, echap(familleTitre[t.famille] || ''));
        el('h2', { id: 'terme-titre' }, corps, echap(t.mot));
        para(corps, t.court, 'terme-court', id);
        if (t.anim) placeAnim(el('div', { 'class': 'terme-anim' }, corps), { anim: t.anim, params: t.params || {} });
        if (nt.schema && nt.schema.svg) schemaFig(el('div', { 'class': 'terme-anim' }, corps), nt.schema, id);
        var ex = el('div', { 'class': 'terme-explication' }, corps);
        if (nt.explication && nt.explication.length) nt.explication.forEach(function (s) {
            if (s.titre) el('h3', null, ex, echap(s.titre));
            para(ex, s.texte, null, id);
        });
        else para(ex, t.long, 'terme-long', id);
        if (nt.image && nt.image.image) figureImage(el('div', { 'class': 'terme-image' }, corps), nt.image);
        var rs = (nt.refs || []).filter(function (r) { return REFS[r]; });
        if (rs.length) {
            var br = el('section', { 'class': 'terme-refs' }, corps);
            el('h3', null, br, TXT.references + ' (' + rs.length + ')');
            var ol = el('ol', { 'class': 'refs' }, br);
            rs.forEach(function (r) { refItem(ol, REFS[r], false); });
            el('p', { 'class': 'terme-toutes' }, br, '<a href="#references">' + TXT.toutesRefs + '</a>');
        }
        var liens = el('div', { 'class': 'terme-liens' }, corps);
        if (t.chap && chapParId[t.chap]) {
            var c = chapParId[t.chap];
            el('p', null, liens, TXT.coursLib + '<a href="#c-' + c.id + '">' + c.num + '. ' + echap(c.titre) + '</a>');
        }
        var u = (C.usages[id] || []).filter(function (x) { return x.v; });
        if (u.length) {
            var vus = {}, lst = el('ul', { 'class': 'terme-vu' }, null);
            u.forEach(function (x) {
                var cle = x.v + '/' + x.e;
                if (vus[cle]) return; vus[cle] = 1;
                var href = '#v/' + x.v + (x.e >= 0 ? '/e' + (x.e + 1) : '');
                var lib = x.e >= 0 ? parId[x.v].titre + TXT.etape + (x.e + 1) + TXT.dp + ' ' + parId[x.v].article.etapes[x.e].titre : parId[x.v].titre;
                el('li', null, lst, '<a href="' + href + '">' + echap(lib) + '</a>');
            });
            el('p', null, liens, TXT.ouLib);
            liens.appendChild(lst);
        }
        el('p', null, liens, '<a href="#t-' + id + '">' + TXT.voirLexique + '</a>');
        montrer();
    }
    function ouvrirRef(id) {
        var r = REFS[id];
        if (!r) return;
        vider();
        el('span', { 'class': 'terme-famille' }, corps, echap(r.essentiel ? TXT.refFond : TXT.refOutil));
        el('h2', { id: 'terme-titre', 'class': 'ref-h2' }, corps, echap(r.titre));
        el('p', { 'class': 'ref-meta' }, corps, metaRef(r));
        if (r.resume) para(corps, r.resume, 'terme-court');
        if (r.apport) { el('h3', null, corps, echap(TXT.refApport)); para(corps, r.apport); }
        el('p', { 'class': 'ref-ouvrir' }, corps, '<a class="bouton bouton-plein" href="' + echap(r.lien) + '" target="_blank" rel="noopener">' + TXT.lireSource + ' ↗</a>');
        var ts = (r.termes || []).filter(function (x) { return LEX[x]; });
        if (ts.length) { var pz = el('p', { 'class': 'puces' }, corps); el('span', { 'class': 'puces-lib' }, pz, TXT.notionsLiees); ts.forEach(function (x) { puceTerme(pz, x); }); }
        var vs = (r.videos || []).filter(function (v) { return parId[v]; });
        if (vs.length) { var pv = el('p', { 'class': 'puces' }, corps); el('span', { 'class': 'puces-lib' }, pv, TXT.videosLiees); vs.forEach(function (v) { el('a', { href: '#v/' + v, 'class': 'puce-video' }, pv, echap(parId[v].titre)); }); }
        var liens = el('div', { 'class': 'terme-liens' }, corps);
        el('p', null, liens, '<a href="#r-' + id + '">' + TXT.voirBiblio + '</a>');
        montrer();
    }
    function fermerTerme() {
        if (panneau.hidden) return;
        panneau.classList.remove('ouvert');
        document.body.classList.remove('terme-ouvert');
        if (window.RIA_demonter) window.RIA_demonter(corps);
        setTimeout(function () { panneau.hidden = true; voile.hidden = true; corps.innerHTML = ''; }, 220);
        if (dernierFocus && dernierFocus.focus) try { dernierFocus.focus({ preventScroll: true }); } catch (e) { }
    }
    document.getElementById('terme-fermer').addEventListener('click', fermerTerme);
    voile.addEventListener('click', fermerTerme);
    corps.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]');
        if (a && !a.hasAttribute('data-terme') && !a.hasAttribute('data-ref')) fermerTerme();
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!visio.hidden) { visio.hidden = true; document.body.classList.remove('fige'); } else fermerTerme(); }
    });
    document.addEventListener('click', function (e) {
        var r = e.target.closest('a.lien-ref[data-ref], button[data-ref]');
        if (r) { e.preventDefault(); ouvrirRef(r.getAttribute('data-ref')); return; }
        var a = e.target.closest('a.terme[data-terme], button[data-terme], .mot[data-terme]');
        if (!a) return;
        e.preventDefault();
        ouvrirTerme(a.getAttribute('data-terme'));
    });

    function puceTerme(parent, id) {
        var t = LEX[id]; if (!t) return;
        var b = el('button', { type: 'button', 'class': 'puce-terme', 'data-terme': id }, parent);
        b.textContent = t.mot;
    }

    /* =================================================================
       ACCUEIL
       ================================================================= */
    function construireAccueil() {
        var R = vueAccueil;
        /* --- tête --- */
        var tete = el('section', { 'class': 'tete', id: 'accueil', 'aria-labelledby': 'titre-page' }, R);
        var tt = el('div', { 'class': 'tete-texte' }, tete);
        el('p', { 'class': 'surtitre' }, tt, 'Generative studio · 100% local');
        el('h1', { id: 'titre-page' }, tt, 'Six videos, one real cat, one laptop <span>The method explained</span>');
        el('p', { 'class': 'chapeau' }, tt, 'Mickey is a real tabby cat. In each of these videos, he takes the place of another character, cat or human, and takes over their movements, sometimes with his partner, another cat. Nothing was filmed with him: every frame was computed by AI models, on a laptop, without any online service.');
        el('p', null, tt, 'This page explains everything: what the project adds to the models, the method behind each video step by step, an animated course on the main principles, and an illustrated glossary of all the technical terms. Words with a dotted underline open an illustrated entry: diagram, full explanation and references.');
        var cta = el('div', { 'class': 'tete-boutons' }, tt);
        el('a', { 'class': 'bouton bouton-plein', href: '#videos' }, cta, 'Watch the videos');
        el('a', { 'class': 'bouton', href: '#contribution' }, cta, 'What the project adds');
        el('a', { 'class': 'bouton', href: '#comprendre' }, cta, 'Understand the principles');
        el('a', { 'class': 'bouton', href: '#lexique' }, cta, 'Illustrated glossary');
        el('a', { 'class': 'bouton', href: '#references' }, cta, TXT.boutonRefs);
        var ta = el('div', { 'class': 'tete-anim' }, tete);
        el('p', { 'class': 'tete-anim-titre' }, ta, 'The principle in 30 seconds');
        placeAnim(ta, { anim: 'a-entrees', params: { titre: 'What the video model receives, and what it renders' } });

        /* --- vidéos --- */
        var sv = el('section', { 'class': 'bloc', id: 'videos', 'aria-labelledby': 'titre-videos' }, R);
        el('h2', { id: 'titre-videos' }, sv, 'The videos and their method');
        el('p', { 'class': 'bloc-intro' }, sv, 'Choose a video: it opens with sound, followed by its full article (ingredients, key ideas, step-by-step method, problems encountered and solutions).');
        var grille = el('div', { 'class': 'cartes' }, sv);
        VIDS.forEach(function (v) { carteVideo(grille, v); });
        construireContribution(R);

        /* --- cours --- */
        var sc = el('section', { 'class': 'bloc cours', id: 'comprendre', 'aria-labelledby': 'titre-cours' }, R);
        el('h2', { id: 'titre-cours' }, sc, 'Understand: the main principles, in animations');
        el('p', { 'class': 'bloc-intro' }, sc, ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen'][C.cours.length] + ' short chapters, from the simplest to the most technical. Each animation can be viewed on its own: the ▶ button starts or stops it, the numbers jump to a step, the slider lets you move forward at your own pace.');
        introCours(sc);
        var som = el('ol', { 'class': 'sommaire' }, sc);
        C.cours.forEach(function (c) {
            el('li', null, som, '<a href="#c-' + c.id + '"><span class="num">' + c.num + '</span>' + echap(c.titre) + '</a>');
        });
        C.cours.forEach(function (c) { chapitre(sc, c); });
        el('p', { 'class': 'cours-sources' }, sc, TXT.coursRefs);

        /* --- lexique --- */
        var sl = el('section', { 'class': 'bloc lexique', id: 'lexique', 'aria-labelledby': 'titre-lexique' }, R);
        el('h2', { id: 'titre-lexique' }, sl, 'Illustrated glossary');
        el('p', { 'class': 'bloc-intro' }, sl, Object.keys(LEX).length + ' terms, each defined simply, with its animation when it has one, the chapter of the course that explains it and the steps where it appears.');
        var outils = el('div', { 'class': 'lex-outils' }, sl);
        var champ = el('input', { type: 'search', 'class': 'lex-champ', placeholder: 'Search for a term (e.g. latent, mask, LoRA)', 'aria-label': 'Search for a term' }, outils);
        var filtres = el('div', { 'class': 'lex-filtres', role: 'group', 'aria-label': 'Term families' }, outils);
        var famActive = '';
        [{ id: '', titre: 'All' }].concat(C.familles).forEach(function (f) {
            var b = el('button', { type: 'button', 'class': 'filtre' + (f.id === '' ? ' actif' : ''), 'data-f': f.id, 'aria-pressed': f.id === '' ? 'true' : 'false' }, filtres);
            b.textContent = f.titre;
            b.addEventListener('click', function () {
                famActive = f.id;
                Array.prototype.forEach.call(filtres.children, function (x) { var on = x.getAttribute('data-f') === famActive; x.classList.toggle('actif', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
                filtrer();
            });
        });
        var compte = el('p', { 'class': 'lex-compte', 'aria-live': 'polite' }, sl);
        var lg = el('div', { 'class': 'lex-grille' }, sl);
        var cartes = [];
        C.familles.forEach(function (f) {
            var ids = Object.keys(LEX).filter(function (id) { return LEX[id].famille === f.id; });
            ids.sort(function (a, b) { return LEX[a].mot.localeCompare(LEX[b].mot, 'en'); });
            ids.forEach(function (id) {
                var t = LEX[id];
                var c = el('article', { 'class': 'mot', id: 't-' + id, 'data-terme': id }, lg);
                el('span', { 'class': 'mot-famille' }, c, echap(f.titre));
                el('h3', null, c, echap(t.mot) + (t.anim ? ' <span class="mot-anim" title="With animation">▶</span>' : ''));
                el('p', null, c, balise(t.court).replace(/<a [^>]*>|<\/a>/g, ''));
                el('button', { type: 'button', 'class': 'mot-plus', 'data-terme': id }, c, TXT.fiche);
                cartes.push({ id: id, el: c, f: t.famille, txt: (t.mot + ' ' + t.court + ' ' + id.replace(/-/g, ' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') });
            });
        });
        function filtrer() {
            var q = champ.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
            var n = 0;
            cartes.forEach(function (c) {
                var ok = (!famActive || c.f === famActive) && (!q || c.txt.indexOf(q) >= 0);
                c.el.hidden = !ok; if (ok) n++;
            });
            compte.textContent = n + ' term' + (n > 1 ? 's' : '') + (q || famActive ? ' shown' : '');
        }
        champ.addEventListener('input', filtrer);
        filtrer();
        construireReferences(R);
    }

    /* Introduction de « Comprendre » : texte, animation, carte de la méthode. */
    function introCours(parent) {
        var I = N.intro;
        if (!I) return;
        var s = el('section', { 'class': 'cours-intro', id: 'c-intro', 'aria-labelledby': 'tc-intro' }, parent);
        el('p', { 'class': 'surtitre' }, s, echap(TXT.vueEnsemble));
        el('h3', { id: 'tc-intro' }, s, echap(I.titre));
        if (I.chapeau) para(s, I.chapeau, 'intro-chapeau');
        var parties = I.sections || [];
        parties.forEach(function (sec, k) {
            var b = el('div', { 'class': 'intro-partie' }, s);
            if (sec.titre) el('h4', null, b, echap(sec.titre));
            (sec.paragraphes || []).forEach(function (p) { para(b, p); });
            if (k === I.anim_apres_section && ANIMS['a-vue-ensemble']) {
                var tx = I.anim_tx || null;
                placeAnim(el('div', { 'class': 'intro-anim' }, s), { anim: 'a-vue-ensemble', params: tx ? { tx: tx, titre: tx.titre } : {} });
            }
        });
        if (I.image && I.image.image) figureImage(el('div', { 'class': 'intro-image' }, s), I.image);
        if (I.carte && I.carte.svg) schemaFig(el('div', { 'class': 'intro-carte' }, s), I.carte);
    }

    /* Section « Contribution » : ce que le projet apporte aux modèles (données : window.RIA_CONTRIB). */
    function animContrib(K, a) {
        var tx = K.anim_tx && K.anim_tx[a.anim];
        return { anim: a.anim, params: tx ? { tx: tx, titre: tx.titre } : (a.params || {}) };
    }
    function construireContribution(R) {
        var K = window.RIA_CONTRIB;
        if (!K || !K.parties) return;
        var s = el('section', { 'class': 'bloc contribution', id: 'contribution', 'aria-labelledby': 'titre-contrib' }, R);
        el('h2', { id: 'titre-contrib' }, s, echap(K.titre));
        if (K.intro) para(s, K.intro, 'bloc-intro');
        if (K.chiffres && K.chiffres.length) {
            var ch = el('div', { 'class': 'contrib-chiffres' }, s);
            K.chiffres.forEach(function (c) {
                var d = el('div', { 'class': 'contrib-chiffre' }, ch);
                el('strong', null, d, echap(c.valeur));
                el('span', null, d, balise(c.texte).replace(/<a [^>]*>|<\/a>/g, ''));
            });
        }
        if (K.partage) {
            var pa = el('div', { 'class': 'contrib-partage' }, s);
            if (K.partage.titre) el('h3', null, pa, echap(K.partage.titre));
            var cols = el('div', { 'class': 'contrib-colonnes' }, pa);
            [['modeles', 'ext'], ['projet', 'proj']].forEach(function (x) {
                var c = K.partage[x[0]];
                if (!c) return;
                var col = el('div', { 'class': 'contrib-col ' + x[1] }, cols);
                el('h4', null, col, echap(c.titre));
                var ul = el('ul', null, col);
                (c.points || []).forEach(function (p) { el('li', null, ul, balise(p)); });
            });
        }
        var som = el('ol', { 'class': 'sommaire contrib-sommaire' }, s);
        K.parties.forEach(function (p, i) {
            el('li', null, som, '<a href="#k-' + p.id + '"><span class="num">' + (i + 1) + '</span>' + echap(p.titre) + '</a>');
        });
        K.parties.forEach(function (p, i) {
            var b = el('section', { 'class': 'contrib-partie', id: 'k-' + p.id, 'aria-labelledby': 'tk-' + p.id }, s);
            el('h3', { id: 'tk-' + p.id }, b, '<span class="num">' + (i + 1) + '</span><span>' + echap(p.titre) + '</span>');
            var paras = p.paragraphes || [], place = false;
            paras.forEach(function (t, k) {
                para(b, t);
                if (p.anim && p.anim.apres === k && ANIMS[p.anim.anim]) { placeAnim(el('div', { 'class': 'contrib-anim' }, b), animContrib(K, p.anim)); place = true; }
            });
            if (p.points && p.points.length) {
                var ul = el('ul', { 'class': 'contrib-points' }, b);
                p.points.forEach(function (x) { el('li', null, ul, balise(x)); });
            }
            if (p.anim && !place && ANIMS[p.anim.anim]) placeAnim(el('div', { 'class': 'contrib-anim' }, b), animContrib(K, p.anim));
            if (p.schema && p.schema.svg) schemaFig(el('div', { 'class': 'contrib-schema' }, b), p.schema);
            if (p.image && p.image.image) figureImage(el('div', { 'class': 'contrib-image' }, b), p.image);
            if (p.images && p.images.length) {
                var gi = el('div', { 'class': 'contrib-images' }, b);
                p.images.forEach(function (im) { if (im && im.image) figureImage(gi, im); });
            }
        });
        if (K.competences && K.competences.groupes) {
            var co = el('div', { 'class': 'contrib-competences' }, s);
            el('h3', null, co, echap(K.competences.titre || ''));
            K.competences.groupes.forEach(function (g) {
                var d = el('div', { 'class': 'contrib-groupe' }, co);
                el('h4', null, d, echap(g.titre));
                var ul = el('ul', { 'class': 'contrib-mots' }, d);
                (g.mots || []).forEach(function (m) { el('li', null, ul, echap(m)); });
            });
        }
    }

    /* Section « Références » : toutes les références de la page, fondamentales d'abord, rangées par famille. */
    function construireReferences(R) {
        var L = N.refs || [];
        if (!L.length) return;
        var s = el('section', { 'class': 'bloc references-page', id: 'references', 'aria-labelledby': 'titre-refs' }, R);
        el('h2', { id: 'titre-refs' }, s, echap(TXT.refsTitre));
        el('p', { 'class': 'bloc-intro' }, s, L.length + TXT.refsIntro);
        [[true, TXT.refsFond, TXT.refsFondIntro], [false, TXT.refsOutils, TXT.refsOutilsIntro]].forEach(function (g) {
            var lst = L.filter(function (r) { return !!r.essentiel === g[0]; });
            if (!lst.length) return;
            var bg = el('div', { 'class': 'refs-groupe' + (g[0] ? ' fond' : '') }, s);
            el('h3', null, bg, echap(g[1]) + ' <span>(' + lst.length + ')</span>');
            el('p', { 'class': 'refs-groupe-intro' }, bg, echap(g[2]));
            var fams = C.familles.map(function (f) { return f.id; });
            C.familles.concat([{ id: '', titre: TXT.refsAutres }]).forEach(function (f) {
                var lf = lst.filter(function (r) { return f.id ? r.famille === f.id : fams.indexOf(r.famille) < 0; });
                if (!lf.length) return;
                el('h4', { 'class': 'refs-famille' }, bg, echap(f.titre));
                var ol = el('ul', { 'class': 'refs refs-biblio' }, bg);
                lf.forEach(function (r) { refItem(ol, r, true); });
            });
        });
    }

    function carteVideo(parent, v) {
        var a = el('a', { 'class': 'carte carte-' + v.couleur, href: '#v/' + v.id }, parent);
        var m = el('div', { 'class': 'carte-media' }, a);
        el('img', { src: v.affiche, alt: '', loading: 'lazy', decoding: 'async' }, m);
        if (survol) {
            var vid = el('video', { muted: true, loop: true, playsinline: true, preload: 'none', 'aria-hidden': 'true' }, m);
            vid.muted = true;
            a.addEventListener('mouseenter', function () { if (!vid.src) vid.src = v.apercu; m.classList.add('lit'); var p = vid.play(); if (p && p.catch) p.catch(function () { }); });
            a.addEventListener('mouseleave', function () { vid.pause(); m.classList.remove('lit'); });
        }
        el('span', { 'class': 'carte-duree' }, m, echap(v.duree));
        var t = el('div', { 'class': 'carte-texte' }, a);
        el('span', { 'class': 'etiquette' }, t, echap(v.etiquette));
        el('h3', null, t, echap(v.titre));
        el('p', { 'class': 'carte-accroche' }, t, echap(v.accroche));
        el('p', { 'class': 'carte-calcul' }, t, echap(v.calcul));
        el('span', { 'class': 'carte-cta' }, t, 'Watch and read the method →');
    }

    function chapitre(parent, c) {
        var s = el('section', { 'class': 'chap', id: 'c-' + c.id, 'aria-labelledby': 'tc-' + c.id }, parent);
        var h = el('header', { 'class': 'chap-tete' }, s);
        el('span', { 'class': 'chap-num', 'aria-hidden': 'true' }, h, String(c.num));
        el('h3', { id: 'tc-' + c.id }, h, echap(c.titre));
        el('p', { 'class': 'chap-phrase' }, s, echap(c.phrase));
        var corpsC = el('div', { 'class': 'chap-corps' + (c.anims.length ? ' avec-anim' : '') }, s);
        var txt = el('div', { 'class': 'chap-texte' }, corpsC);
        c.texte.forEach(function (p) { para(txt, p); });
        if (c.anims.length) {
            var za = el('div', { 'class': 'chap-anims' + (c.anims.length > 1 ? ' plusieurs' : '') }, s);
            c.anims.forEach(function (a) { placeAnim(za, a); });
        }
        if (c.images.length) {
            var zi = el('div', { 'class': 'chap-images' + (c.images.length > 1 ? ' deux' : '') }, s);
            c.images.forEach(function (im) { figureImage(zi, im); });
        }
        if (c.detail && c.detail.length) {
            var d = el('details', { 'class': 'plus-loin' }, s);
            el('summary', null, d, 'Going further');
            c.detail.forEach(function (p) { para(d, p); });
        }
        if (c.videos && c.videos.length) {
            var vu = el('p', { 'class': 'chap-videos' }, s, 'In the videos: ');
            c.videos.forEach(function (id) { if (parId[id]) el('a', { href: '#v/' + id, 'class': 'puce-video' }, vu, echap(parId[id].titre)); });
        }
    }

    function listeRefs(parent, refs) {
        var ol = el('ol', { 'class': 'refs' }, parent);
        refs.forEach(function (r) {
            var li = el('li', null, ol);
            var g = REFS[refParLien[normLien(r.lien)]];
            var m = g || r;
            var t = r.lien ? '<a href="' + echap(r.lien) + '" target="_blank" rel="noopener">' + echap(m.titre || r.titre) + '</a>' : echap(r.titre);
            el('p', { 'class': 'ref-titre' }, li, t + ' <span>' + echap([m.auteurs, m.annee, m.lieu].filter(Boolean).join(' · ')) + '</span>');
            if (r.role) el('p', { 'class': 'ref-role' }, li, balise(r.role));
            var ts = g ? (g.termes || []).filter(function (id) { return LEX[id]; }).slice(0, 5) : [];
            if (ts.length) { var pz = el('p', { 'class': 'puces ref-puces' }, li); el('span', { 'class': 'puces-lib' }, pz, TXT.notionsLiees); ts.forEach(function (id) { puceTerme(pz, id); }); }
        });
    }

    /* =================================================================
       ARTICLE D'UNE VIDÉO
       ================================================================= */
    var articleCourant = null, espion = null;
    function construireArticle(v) {
        if (window.RIA_demonter) window.RIA_demonter(vueArticle);
        if (espion) { espion.disconnect(); espion = null; }
        vueArticle.innerHTML = '';
        articleCourant = v.id;
        var A = v.article, R = vueArticle;
        R.className = 'article article-' + v.couleur;

        var nav = el('div', { 'class': 'art-retour' }, R);
        el('a', { href: '#videos', 'class': 'lien-retour' }, nav, '← All videos');
        var i = VIDS.indexOf(v);
        var prec = VIDS[(i + VIDS.length - 1) % VIDS.length], suiv = VIDS[(i + 1) % VIDS.length];
        var ns = el('span', { 'class': 'art-voisins' }, nav);
        el('a', { href: '#v/' + prec.id, title: 'Previous video: ' + prec.titre }, ns, '‹ ' + echap(prec.titre));
        el('a', { href: '#v/' + suiv.id, title: 'Next video: ' + suiv.titre }, ns, echap(suiv.titre) + ' ›');

        /* tête : lecteur + résumé */
        var tete = el('header', { 'class': 'art-tete' + (v.paysage ? ' paysage' : '') }, R);
        var lec = el('div', { 'class': 'art-lecteur' }, tete);
        var r = ratioNum(v.ratio);
        lec.style.width = v.paysage ? '100%' : 'min(100%, calc(76vh * ' + r.toFixed(4) + '))';
        var video = el('video', { controls: true, preload: 'none', playsinline: true, poster: v.affiche, src: v.video, style: 'aspect-ratio:' + v.ratio }, lec);
        video.setAttribute('aria-label', 'Video: ' + v.titre_long);
        var res = el('div', { 'class': 'art-resume' }, tete);
        el('span', { 'class': 'etiquette' }, res, echap(v.etiquette));
        el('h1', null, res, echap(v.titre_long));
        var meta = el('ul', { 'class': 'art-meta' }, res);
        [['Duration', v.duree], ['Format', v.format], ['Render', v.calcul]].forEach(function (x) { el('li', null, meta, '<span>' + x[0] + '</span>' + echap(x[1])); });
        para(res, A.en_bref, 'art-bref');

        /* sous-navigation */
        var sn = el('nav', { 'class': 'art-nav', 'aria-label': 'Article sections' }, R);
        var parties = [['a-defi', 'The request'], ['a-ingredients', 'Ingredients'], ['a-idees', 'Key ideas'], ['a-methode', 'Step-by-step method'], ['a-problemes', 'Problems and solutions'], ['a-resultat', 'Outcome'], ['a-mots', 'The words'], ['a-sources', 'Sources']];
        parties.forEach(function (p) {
            var b = el('button', { type: 'button', 'data-cible': p[0] }, sn);
            b.textContent = p[1];
            b.addEventListener('click', function () { var c = document.getElementById(p[0]); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
        });

        /* chiffres */
        if (A.chiffres && A.chiffres.length) {
            var ch = el('div', { 'class': 'chiffres' }, R);
            A.chiffres.forEach(function (c) { el('div', { 'class': 'chiffre' }, ch, '<strong>' + echap(c.v) + '</strong><span>' + balise(c.k) + '</span>'); });
        }

        /* demande et difficultés */
        var sd = section(R, 'a-defi', 'The request and its difficulties');
        para(sd, A.defi, 'art-defi');
        if (A.difficultes && A.difficultes.length) {
            var ul = el('ul', { 'class': 'difficultes' }, sd);
            A.difficultes.forEach(function (d) { el('li', null, ul, balise(d)); });
        }

        /* ingrédients */
        var si = section(R, 'a-ingredients', 'The ingredients', 'What goes into making it, and the role of each one.');
        var gi = el('div', { 'class': 'ingredients' }, si);
        A.ingredients.forEach(function (g) {
            var c = el('article', { 'class': 'ingredient' + (g.image ? ' avec-image' : '') }, gi);
            if (g.image) {
                var b = el('button', { type: 'button', 'class': 'ingredient-image', 'aria-label': 'Enlarge the image: ' + g.nom }, c);
                el('img', { src: g.image, alt: '', loading: 'lazy' }, b);
                b.addEventListener('click', function () { ouvrirVisionneuse(g.image, g.nom + ': ' + g.detail); });
            }
            var t = el('div', { 'class': 'ingredient-texte' }, c);
            el('h3', null, t, echap(g.nom));
            el('p', { 'class': 'ingredient-role' }, t, echap(g.role));
            para(t, g.detail);
            if (g.terme && LEX[g.terme]) { var pp = el('p', { 'class': 'puces' }, t); puceTerme(pp, g.terme); }
        });

        /* idées clés */
        var sk = section(R, 'a-idees', 'The key ideas', 'The principles that make this video work, each with its animation.');
        A.idees.forEach(function (d, k) {
            var b = el('div', { 'class': 'idee' + (d.visuel ? ' avec-visuel' : '') }, sk);
            var t = el('div', { 'class': 'idee-texte' }, b);
            el('h3', null, t, '<span class="idee-num">' + (k + 1) + '</span>' + echap(d.titre));
            para(t, d.texte);
            if (d.visuel) visuel(el('div', { 'class': 'idee-visuel' }, b), d.visuel);
        });

        /* méthode */
        var sm = section(R, 'a-methode', 'The step-by-step method', A.etapes.length + ' steps, in the order in which they were carried out, abandoned leads included. For each one: what it does, why, how, with which settings.');
        var mg = el('div', { 'class': 'methode' }, sm);
        var som = el('nav', { 'class': 'methode-sommaire', 'aria-label': 'Steps' }, mg);
        var ol = el('ol', { 'class': 'etapes' }, mg);
        var lienSom = [];
        A.etapes.forEach(function (e, k) {
            var a = el('a', { href: '#v/' + v.id + '/e' + (k + 1) }, som, '<span>' + (k + 1) + '</span>' + echap(e.titre));
            lienSom.push(a);
            etape(ol, v, e, k);
        });
        if ('IntersectionObserver' in window) {
            espion = new IntersectionObserver(function (en) {
                en.forEach(function (x) {
                    if (x.isIntersecting) {
                        var k = +x.target.getAttribute('data-k');
                        lienSom.forEach(function (l, j) { l.classList.toggle('actif', j === k); });
                    }
                });
            }, { rootMargin: '-35% 0px -60% 0px' });
            Array.prototype.forEach.call(ol.children, function (li) { espion.observe(li); });
        }

        /* problèmes */
        var sp = section(R, 'a-problemes', 'The problems encountered, and their solutions', 'What was seen on screen, why it happened, and what was done.');
        var gp = el('div', { 'class': 'problemes' }, sp);
        A.problemes.forEach(function (p, k) {
            var c = el('article', { 'class': 'probleme' }, gp);
            el('h3', null, c, '<span class="pb-num">' + (k + 1) + '</span>' + echap(p.titre));
            var dl = el('dl', { 'class': 'pb-chaine' }, c);
            [['What was seen', p.probleme, 'vu'], ['Why', p.cause, 'cause'], ['What was done', p.solution, 'solution'], ['Outcome', p.resultat, 'res']].forEach(function (x) {
                if (!x[1]) return;
                el('dt', { 'class': 'pb-' + x[2] }, dl, x[0]);
                el('dd', { 'class': 'pb-' + x[2] }, dl, balise(x[1]));
            });
            if (p.visuel) {
                var bt = el('button', { type: 'button', 'class': 'pb-voir', 'aria-expanded': 'false' }, c, p.visuel.anim ? '▶ View the animation' : '▣ View the image');
                var zv = el('div', { 'class': 'pb-visuel', hidden: true }, c);
                bt.addEventListener('click', function () {
                    var ouvrir = zv.hidden;
                    zv.hidden = !ouvrir; bt.setAttribute('aria-expanded', ouvrir ? 'true' : 'false');
                    bt.textContent = ouvrir ? 'Hide' : (p.visuel.anim ? '▶ View the animation' : '▣ View the image');
                    if (ouvrir && !zv.firstChild) { var w = visuel(zv, p.visuel); if (w && w.classList.contains('anim-place')) monterMaintenant(w); }
                    else if (!ouvrir && window.RIA_demonter) { window.RIA_demonter(zv); zv.innerHTML = ''; }
                });
            }
        });

        /* résultat, outils */
        var sr = section(R, 'a-resultat', 'The result');
        para(sr, A.resultat, 'art-resultat');
        if (A.outils && A.outils.length) {
            el('h3', { 'class': 'sous-titre' }, sr, 'The tools used');
            var to = el('dl', { 'class': 'outils' }, sr);
            A.outils.forEach(function (o) { el('dt', null, to, echap(o.nom)); el('dd', null, to, balise(o.role)); });
        }

        /* mots */
        var sw = section(R, 'a-mots', 'The words in this article', 'Tap a word to open its definition and its animation.');
        var ids = Object.keys(C.usages).filter(function (id) { return C.usages[id].some(function (u) { return u.v === v.id; }); });
        ids.sort(function (a, b) { return LEX[a].mot.localeCompare(LEX[b].mot, 'en'); });
        var pm = el('div', { 'class': 'puces puces-mots' }, sw);
        ids.forEach(function (id) { puceTerme(pm, id); });

        /* sources */
        var ss = section(R, 'a-sources', 'Note and sources');
        el('p', { 'class': 'art-note' }, ss, echap(v.note));
        var dr = el('details', { 'class': 'references' }, ss);
        el('summary', null, dr, 'References (' + v.references.length + ')');
        listeRefs(dr, v.references);

        var fin = el('div', { 'class': 'art-fin' }, R);
        el('a', { href: '#v/' + prec.id, 'class': 'bouton' }, fin, '‹ ' + echap(prec.titre));
        el('a', { href: '#videos', 'class': 'bouton' }, fin, 'All videos');
        el('a', { href: '#v/' + suiv.id, 'class': 'bouton bouton-plein' }, fin, echap(suiv.titre) + ' ›');
    }

    function section(parent, id, titre, intro) {
        var s = el('section', { 'class': 'art-section', id: id, 'aria-labelledby': 't-' + id }, parent);
        el('h2', { id: 't-' + id }, s, echap(titre));
        if (intro) el('p', { 'class': 'bloc-intro' }, s, echap(intro));
        return s;
    }

    function etape(ol, v, e, k) {
        var li = el('li', { 'class': 'etape', id: 'e' + (k + 1), 'data-k': k }, ol);
        el('span', { 'class': 'etape-num', 'aria-hidden': 'true' }, li, String(k + 1));
        var c = el('div', { 'class': 'etape-corps' }, li);
        el('h3', null, c, echap(e.titre));
        if (e.simple) para(c, e.simple, 'etape-simple');
        if (e.pourquoi) { var bp = el('div', { 'class': 'etape-bloc pourquoi' }, c); el('h4', null, bp, 'Why'); para(bp, e.pourquoi); }
        if (e.comment) { var bc = el('div', { 'class': 'etape-bloc comment' }, c); el('h4', null, bc, 'How'); para(bc, e.comment); }
        visuels(c, e.visuels);
        if (e.reglages && e.reglages.length) {
            var d = el('details', { 'class': 'reglages', open: e.reglages.length <= 3 }, c);
            el('summary', null, d, 'The settings explained (' + e.reglages.length + ')');
            var t = el('dl', null, d);
            e.reglages.forEach(function (r) {
                el('dt', null, t, echap(r.nom) + ' <b>' + echap(r.valeur) + '</b>');
                el('dd', null, t, balise(r.sens || ''));
            });
        }
        var pied = el('div', { 'class': 'etape-pied' }, c);
        if (e.ou) {
            var ou = String(e.ou).toLowerCase();
            var ic = ou.indexOf('card') >= 0 ? '▦' : (/processor|cpu/.test(ou) ? '◇' : '•');
            el('span', { 'class': 'etape-ou', title: 'Where the computation runs' }, pied, ic + ' ' + echap(e.ou));
        }
        if (e.duree) el('span', { 'class': 'etape-duree', title: 'Duration' }, pied, '⏱ ' + echap(e.duree));
        if (e.outils && e.outils.length) {
            var po = el('span', { 'class': 'etape-outils' }, pied);
            e.outils.forEach(function (o) { el('span', { 'class': 'outil' }, po, echap(o)); });
        }
        if (e.termes && e.termes.length) {
            var pt = el('div', { 'class': 'puces etape-termes' }, c);
            el('span', { 'class': 'puces-lib' }, pt, 'Mots :');
            e.termes.forEach(function (id) { puceTerme(pt, id); });
        }
    }

    /* =================================================================
       NAVIGATION
       ================================================================= */
    /* Aller à un repère, puis recaler si des animations montées au-dessus ont décalé la page
       (seulement si le lecteur n'a pas défilé entre-temps). */
    function allerA(c) {
        var bouge = false;
        function stop() { bouge = true; }
        ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stop, { once: true, passive: true }); });
        function caler() { c.scrollIntoView({ block: 'start', behavior: 'instant' }); }
        requestAnimationFrame(caler);
        [150, 400, 800, 1300, 2000, 3000].forEach(function (t) {
            setTimeout(function () {
                if (bouge || !c.isConnected) return;
                var attendu = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 76;
                if (Math.abs(c.getBoundingClientRect().top - attendu) > 8) caler();
            }, t);
        });
    }
    var accueilConstruit = false;
    function afficherAccueil(cible) {
        if (!accueilConstruit) { construireAccueil(); accueilConstruit = true; }
        if (!vueArticle.hidden) {
            if (window.RIA_demonter) window.RIA_demonter(vueArticle);
            vueArticle.innerHTML = ''; vueArticle.hidden = true; articleCourant = null;
        }
        vueAccueil.hidden = false;
        document.documentElement.classList.remove('en-article');
        document.title = TITRE_PAGE;
        var c = cible && document.getElementById(cible);
        if (c) {
            allerA(c);
            if (c.classList.contains('mot') || c.classList.contains('ref-entree')) { c.classList.add('eclaire'); setTimeout(function () { c.classList.remove('eclaire'); }, 2200); }
        } else window.scrollTo(0, 0);
    }
    function afficherArticle(id, etapeN) {
        var v = parId[id];
        if (!v) { afficherAccueil('videos'); return; }
        vueAccueil.hidden = true;
        vueArticle.hidden = false;
        document.documentElement.classList.add('en-article');
        if (articleCourant !== id) construireArticle(v);
        document.title = v.titre + ' · method — AI video work — Julien de Saint Angel';
        var c = etapeN ? document.getElementById('e' + etapeN) : null;
        if (c) allerA(c);
        else window.scrollTo(0, 0);
    }
    function router() {
        var h = decodeURIComponent(location.hash.replace(/^#/, ''));
        if (h.indexOf('v/') === 0) {
            var p = h.split('/');
            afficherArticle(p[1], p[2] && /^e\d+$/.test(p[2]) ? p[2].slice(1) : null);
        } else {
            afficherAccueil(h || null);
        }
        fermerTerme();
    }
    window.addEventListener('hashchange', router);
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    router();

    /* barre du haut : fond plein après défilement */
    var barre = document.getElementById('barre');
    function majBarre() { barre.classList.toggle('pleine', window.scrollY > 30); }
    window.addEventListener('scroll', majBarre, { passive: true });
    majBarre();
})();
