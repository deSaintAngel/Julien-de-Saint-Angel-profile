// Réalisations — vidéos génératives (15/12/2026).
// Lit window.REALISATIONS (js/realisations-data.js) : textes FR/EN, rangées, vidéos, fiches techniques.
(function () {
    'use strict';

    var D = window.REALISATIONS;
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var params = new URLSearchParams(location.search);
    var langue = 'fr';
    if (params.get('lang') === 'en' || params.get('lang') === 'fr') langue = params.get('lang');
    else if (localStorage.getItem('realisations-langue') === 'en') langue = 'en';

    var dernierFocus = null;

    function t(v) {
        if (v == null) return '';
        if (typeof v === 'string') return v;
        return v[langue] != null ? v[langue] : (v.fr || '');
    }

    function el(tag, attrs, enfants) {
        var e = document.createElement(tag);
        if (attrs) Object.keys(attrs).forEach(function (k) {
            if (k === 'texte') e.textContent = attrs[k];
            else if (k === 'classe') e.className = attrs[k];
            else if (attrs[k] !== null && attrs[k] !== undefined && attrs[k] !== false) e.setAttribute(k, attrs[k]);
        });
        (enfants || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return e;
    }

    function video(id) { return D.videos.filter(function (v) { return v.id === id; })[0]; }

    function metaLigne(v) {
        var bouts = [];
        if (v.duree) bouts.push(t(v.duree));
        if (v.format) bouts.push(t(v.format));
        if (v.calcul) bouts.push(t(v.calcul));
        return bouts.join(' · ');
    }

    // ---------- Textes fixes ----------
    function textesFixes() {
        document.documentElement.lang = langue;
        document.title = t(D.page.titre_onglet);
        Array.prototype.forEach.call(document.querySelectorAll('[data-t]'), function (n) {
            var c = D.page.textes[n.getAttribute('data-t')];
            if (c) n.textContent = t(c);
        });
        Array.prototype.forEach.call(document.querySelectorAll('.langue button'), function (b) {
            b.classList.toggle('actif', b.getAttribute('data-langue') === langue);
            b.setAttribute('aria-pressed', b.getAttribute('data-langue') === langue ? 'true' : 'false');
        });
        Array.prototype.forEach.call(document.querySelectorAll('a[href^="index.html"]'), function (a) {
            a.setAttribute('href', langue === 'en' ? 'index.html?lang=en#projects-en' : 'index.html#projets');
        });
        $('#fermer-modale').setAttribute('aria-label', t(D.page.textes.fermer));
    }

    // ---------- Tête ----------
    var tete = null;
    function remplirTete() {
        tete = video(D.page.tete);
        $('#titre-tete').textContent = t(tete.titre);
        $('#meta-tete').innerHTML = '';
        $('#meta-tete').appendChild(el('b', { texte: t(tete.etiquette) }));
        $('#meta-tete').appendChild(document.createTextNode('  ·  ' + metaLigne(tete)));
        $('#pitch-tete').textContent = t(tete.accroche);
        var puces = $('#puces-tete');
        puces.innerHTML = '';
        (tete.puces || []).forEach(function (p) { puces.appendChild(el('li', { texte: t(p) })); });
        $('#tete-fond').style.backgroundImage = 'url("' + tete.affiche + '")';
        var v = $('#video-tete');
        var srcTete = tete.video || tete.apercu;
        if (v.getAttribute('data-src') !== srcTete) {
            v.setAttribute('data-src', srcTete);
            v.poster = tete.affiche;
            v.src = srcTete;
            var p = v.play(); if (p && p.catch) p.catch(function () {});
        }
        majBoutonSon();
    }

    function majBoutonSon() {
        var v = $('#video-tete'), b = $('#son-tete');
        b.textContent = v.muted ? '🔇' : '🔊';
        b.setAttribute('aria-label', t(D.page.textes[v.muted ? 'son_on' : 'son_off']));
        b.setAttribute('title', t(D.page.textes[v.muted ? 'son_on' : 'son_off']));
    }

    // ---------- Rangées ----------
    var survol = null;
    function carte(v) {
        var b = el('button', { type: 'button', classe: 'carte' + (v.large ? ' large' : ''), 'data-id': v.id });
        b.setAttribute('aria-label', t(v.titre) + ' — ' + t(D.page.textes.ouvrir_fiche));
        if (v.affiche) {
            b.appendChild(el('img', { src: v.affiche, alt: '', loading: 'lazy' }));
        } else {
            b.appendChild(el('span', { classe: 'affiche-texte' }, [
                el('span', { classe: 'grand', texte: t(v.titre_affiche || v.titre) }),
                el('span', { classe: 'petit', texte: t(v.sous_affiche || '') })
            ]));
        }
        if (v.etiquette) b.appendChild(el('span', { classe: 'etiquette ' + (v.couleur || ''), texte: t(v.etiquette) }));
        b.appendChild(el('span', { classe: 'voile' }, [
            el('span', { classe: 'nom', texte: t(v.titre) }),
            el('span', { classe: 'infos', texte: metaLigne(v) })
        ]));
        b.addEventListener('click', function () { ouvrir(v.id); });
        if (v.apercu) {
            var lancer = function () {
                if (window.matchMedia('(hover: none)').matches) return;
                clearTimeout(survol);
                survol = setTimeout(function () {
                    var vid = b.querySelector('video');
                    if (!vid) {
                        vid = el('video', { muted: '', loop: '', playsinline: '', preload: 'auto' });
                        vid.muted = true;
                        vid.src = v.apercu;
                        b.insertBefore(vid, b.children[1]);
                    }
                    var p = vid.play(); if (p && p.catch) p.catch(function () {});
                    b.classList.add('lecture');
                }, 350);
            };
            var arreter = function () {
                clearTimeout(survol);
                b.classList.remove('lecture');
                var vid = b.querySelector('video'); if (vid) vid.pause();
            };
            b.addEventListener('mouseenter', lancer);
            b.addEventListener('focus', lancer);
            b.addEventListener('mouseleave', arreter);
            b.addEventListener('blur', arreter);
        }
        return b;
    }

    function remplirRangees() {
        var main = $('#rangees');
        main.innerHTML = '';
        D.rangees.forEach(function (r) {
            var items = r.ids ? r.ids.map(video).filter(Boolean) : [];
            if (!items.length) return;
            var s = el('section', { classe: 'rangee', id: r.id, 'aria-labelledby': 'titre-' + r.id });
            s.appendChild(el('h2', { id: 'titre-' + r.id, texte: t(r.titre) }));
            if (r.sous) s.appendChild(el('p', { classe: 'sous', texte: t(r.sous) }));
            var piste = el('div', { classe: 'piste' });
            items.forEach(function (v) { piste.appendChild(carte(v)); });
            var g = el('button', { type: 'button', classe: 'fleche g', 'aria-label': t(D.page.textes.gauche), texte: '‹' });
            var d = el('button', { type: 'button', classe: 'fleche d', 'aria-label': t(D.page.textes.droite), texte: '›' });
            g.addEventListener('click', function () { piste.scrollBy({ left: -piste.clientWidth * 0.8, behavior: 'smooth' }); });
            d.addEventListener('click', function () { piste.scrollBy({ left: piste.clientWidth * 0.8, behavior: 'smooth' }); });
            s.appendChild(el('div', { classe: 'defilement' }, [g, piste, d]));
            main.appendChild(s);
        });
    }

    // ---------- Comment ça marche ----------
    function remplirPrincipe() {
        var P = D.principe;
        if (P.chapitres) { remplirArticlePrincipe(P); return; }
        $('#principe-intro').textContent = t(P.intro);
        var ol = $('#chaine');
        ol.innerHTML = '';
        D.principe.etapes.forEach(function (e) {
            ol.appendChild(el('li', null, [
                el('b', { texte: t(e.nom) }),
                el('span', { texte: t(e.texte) }),
                e.outils ? el('span', { classe: 'outils', texte: t(e.outils) }) : null
            ]));
        });
        var pf = $('#principe-figures');
        pf.innerHTML = '';
        if (D.principe.figures && D.principe.figures.length) pf.appendChild(grilleFigures(D.principe.figures));
        var pr = $('#principe-refs');
        pr.innerHTML = '';
        if (D.principe.references && D.principe.references.length) {
            pr.appendChild(el('h3', { texte: tx('principe_refs') }));
            pr.appendChild(references(D.principe.references));
        }
        $('#pied-texte').textContent = t(D.page.textes.pied);
    }

    // Article « Comment ça marche » : chapitres, schémas, lexique, références
    function remplirArticlePrincipe(P) {
        if (P.titre) $('#titre-principe').textContent = t(P.titre);
        $('#principe-intro').textContent = t(P.intro);
        var ol = $('#chaine');
        ol.innerHTML = '';
        ol.className = 'sommaire-principe';
        P.chapitres.forEach(function (ch, i) {
            ol.appendChild(el('li', null, [el('a', { href: '#chapitre-' + (i + 1), texte: t(ch.titre) })]));
        });
        var pf = $('#principe-figures');
        pf.innerHTML = '';
        P.chapitres.forEach(function (ch, i) {
            var a = el('article', { classe: 'chapitre', id: 'chapitre-' + (i + 1) });
            a.appendChild(el('h3', null, [el('span', { classe: 'num', texte: String(i + 1) }), t(ch.titre)]));
            (ch.texte || []).forEach(function (p) { a.appendChild(el('p', { texte: t(p) })); });
            if (ch.figures && ch.figures.length) a.appendChild(grilleFigures(ch.figures));
            pf.appendChild(a);
        });
        if (P.lexique && P.lexique.length) {
            pf.appendChild(el('h3', { classe: 'titre-bloc', texte: tx('f_lexique') }));
            pf.appendChild(lexique(P.lexique));
        }
        var pr = $('#principe-refs');
        pr.innerHTML = '';
        if (P.references && P.references.length) {
            pr.appendChild(el('h3', { texte: tx('principe_refs') }));
            pr.appendChild(references(P.references));
        }
        $('#pied-texte').textContent = t(D.page.textes.pied);
    }

    function lexique(L) {
        var dl = el('dl', { classe: 'lexique' });
        L.forEach(function (x) {
            dl.appendChild(el('div', null, [el('dt', { texte: t(x.mot) }), el('dd', { texte: t(x.def) })]));
        });
        return dl;
    }

    // ---------- Schémas, illustrations, références ----------
    var SVGNS = 'http://www.w3.org/2000/svg';
    function svg(tag, attrs, enfants) {
        var e = document.createElementNS(SVGNS, tag);
        Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
        (enfants || []).forEach(function (c) { if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
        return e;
    }
    function tx(cle) { return t(D.page.textes[cle]); }

    // Chaîne d'étapes : entrée → traitements → sortie
    function schemaChaine(s) {
        var ol = el('ol', { classe: 'schema-chaine' });
        (s.etapes || []).forEach(function (m) {
            ol.appendChild(el('li', { classe: 'maillon' + (m.genre ? ' g-' + m.genre : '') }, [
                el('b', { texte: t(m.label) }),
                m.detail ? el('span', { texte: t(m.detail) }) : null
            ]));
        });
        return ol;
    }

    // Fenêtres glissantes : le modèle calcule la vidéo par morceaux qui se chevauchent
    function schemaFenetres(s) {
        var T = +s.total, L = +s.longueur, P = +s.pas, A = +(s.ancrage || 0);
        var n = +(s.nombre || Math.max(1, Math.ceil((T - L) / P) + 1));
        var W = 760, rangs = Math.min(n, 3), H = 26 + rangs * 30 + 40;
        var x = function (i) { return 16 + (W - 32) * i / T; };
        var g = svg('svg', { viewBox: '0 0 ' + W + ' ' + H, 'class': 'schema-svg', role: 'img', 'aria-label': t(s.titre || '') });
        for (var k = 0; k < n; k++) {
            var debut = k * P, fin = Math.min(debut + L, T);
            if (debut >= T) break;
            var y = 14 + (k % rangs) * 30;
            g.appendChild(svg('rect', { x: x(debut), y: y, width: Math.max(2, x(fin) - x(debut)), height: 20, rx: 4, 'class': 'fen' }));
            if (k > 0 && A) g.appendChild(svg('rect', { x: x(debut), y: y, width: Math.max(2, x(Math.min(debut + A, fin)) - x(debut)), height: 20, rx: 4, 'class': 'ancre' }));
            if (n <= 16) g.appendChild(svg('text', { x: x(debut) + (k > 0 && A ? x(A) - x(0) + 4 : 5), y: y + 14, 'class': 'fen-txt' }, [String(k + 1)]));
        }
        var ya = H - 24;
        g.appendChild(svg('line', { x1: x(0), y1: ya, x2: x(T), y2: ya, 'class': 'axe' }));
        var pasG = T > 400 ? 100 : (T > 150 ? 50 : 20);
        for (var i = 0; i <= T - pasG * 0.45; i += pasG) {
            g.appendChild(svg('line', { x1: x(i), y1: ya - 4, x2: x(i), y2: ya + 4, 'class': 'axe' }));
            g.appendChild(svg('text', { x: x(i), y: ya + 17, 'class': 'axe-txt', 'text-anchor': i === 0 ? 'start' : 'middle' }, [String(i)]));
        }
        g.appendChild(svg('text', { x: x(T), y: ya + 17, 'class': 'axe-txt', 'text-anchor': 'end' }, [T + ' ' + tx('sc_images')]));
        var bloc = el('div', { classe: 'schema-fenetres' });
        bloc.appendChild(g);
        bloc.appendChild(el('div', { classe: 'legende-svg' }, [
            el('span', { classe: 'pastille fen' }), el('span', { texte: t(s.legende_fen) || tx('sc_fen') }),
            A ? el('span', { classe: 'pastille ancre' }) : null, A ? el('span', { texte: t(s.legende_ancre) || tx('sc_ancre') }) : null
        ]));
        return bloc;
    }

    // Barres comparées (tailles, durées…)
    function schemaBarres(s) {
        var items = s.items || [];
        var max = Math.max.apply(null, items.map(function (i) { return +i.valeur || 0; })) || 1;
        var bloc = el('div', { classe: 'schema-barres' });
        items.forEach(function (i) {
            var rempli = el('span', { classe: 'barre-rempli' + (i.genre ? ' g-' + i.genre : '') });
            rempli.style.width = Math.max(1.5, 100 * (+i.valeur || 0) / max) + '%';
            bloc.appendChild(el('div', { classe: 'barre-ligne' }, [
                el('span', { classe: 'lib', texte: t(i.label) }),
                el('span', { classe: 'barre-piste' }, [rempli]),
                el('span', { classe: 'val', texte: t(i.texte) || (i.valeur + (s.unite ? ' ' + t(s.unite) : '')) })
            ]));
        });
        return bloc;
    }

    // Frise : déroulé dans le temps
    function schemaFrise(s) {
        var ol = el('ol', { classe: 'schema-frise' });
        (s.evenements || []).forEach(function (e) {
            ol.appendChild(el('li', { classe: e.genre ? 'g-' + e.genre : '' }, [
                el('b', { texte: t(e.quand) }), el('span', { texte: t(e.quoi) })
            ]));
        });
        return ol;
    }

    // Débruitage : du bruit pur à l'image, en quelques pas (illustration du principe)
    function schemaDebruitage(s) {
        var n = Math.max(3, Math.min(9, +(s.pas || 6)));
        var bloc = el('div', { classe: 'schema-debruitage' });
        for (var k = 0; k <= n; k++) {
            var r = 1 - k / n;
            var tuile = el('div', { classe: 'tuile' });
            var im = el('img', { src: s.image, alt: '', loading: 'lazy' });
            im.style.filter = 'blur(' + (14 * r * r).toFixed(1) + 'px) saturate(' + (1 - 0.6 * r).toFixed(2) + ')';
            tuile.appendChild(im);
            var b = el('span', { classe: 'bruit' });
            b.style.opacity = (0.95 * r).toFixed(2);
            tuile.appendChild(b);
            var lib = k === 0 ? tx('sc_bruit') : (k === n ? tx('sc_image') : tx('sc_pas') + ' ' + k);
            bloc.appendChild(el('div', { classe: 'case' }, [tuile, el('span', { texte: lib })]));
        }
        return bloc;
    }

    // Architecture : couches lues de haut en bas, blocs par couche, ce qui circule entre deux couches
    function schemaArchi(s) {
        var bloc = el('div', { classe: 'schema-archi' });
        var cs = s.couches || [];
        cs.forEach(function (c, i) {
            var tete = el('div', { classe: 'couche-tete' }, [
                el('span', { classe: 'num', texte: String(i + 1) }),
                el('b', { texte: t(c.titre) }),
                c.repete ? el('span', { classe: 'repete', texte: '↻ ' + t(c.repete) }) : null
            ]);
            var blocs = el('div', { classe: 'blocs' });
            (c.blocs || []).forEach(function (b) {
                blocs.appendChild(el('div', { classe: 'bloc' + (b.genre ? ' g-' + b.genre : '') }, [
                    el('b', { texte: t(b.nom) }),
                    b.detail ? el('span', { classe: 'detail', texte: t(b.detail) }) : null,
                    b.ou ? el('span', { classe: 'ou', texte: t(b.ou) }) : null
                ]));
            });
            bloc.appendChild(el('div', { classe: 'couche' + (c.repete ? ' boucle' : '') }, [
                tete, c.note ? el('p', { classe: 'couche-note', texte: t(c.note) }) : null, blocs
            ]));
            if (i < cs.length - 1) bloc.appendChild(el('div', { classe: 'lien' }, [
                el('span', { classe: 'fleche', 'aria-hidden': 'true', texte: '↓' }),
                c.vers ? el('span', { classe: 'vers', texte: t(c.vers) }) : null
            ]));
        });
        return bloc;
    }

    function rendreSchema(s) {
        switch (s.type) {
            case 'archi': return schemaArchi(s);
            case 'chaine': return schemaChaine(s);
            case 'fenetres': return schemaFenetres(s);
            case 'barres': return schemaBarres(s);
            case 'frise': return schemaFrise(s);
            case 'debruitage': return schemaDebruitage(s);
            default: return el('div');
        }
    }

    function contenuFigure(f) {
        if (f.genre === 'image' && f.src) return el('img', { src: f.src, alt: t(f.alt || f.legende), loading: 'lazy' });
        if (f.genre === 'schema' && f.schema) return rendreSchema(f.schema);
        return null;
    }

    function figure(f) {
        var fig = el('figure', { classe: 'figure' + (f.large ? ' large' : '') + (f.genre === 'schema' ? ' fig-schema' : '') + (f.schema && f.schema.type === 'archi' ? ' fig-archi' : '') });
        var agr = el('button', { type: 'button', classe: 'agrandir', title: tx('agrandir'), 'aria-label': tx('agrandir') + ' : ' + t(f.titre || f.legende) }, [
            el('span', { 'aria-hidden': 'true', texte: '⤢' }), el('span', { classe: 'agrandir-txt', texte: tx('agrandir') })
        ]);
        agr.addEventListener('click', function () { visionner(f); });
        fig.appendChild(el('div', { classe: 'fig-tete' }, [f.titre ? el('div', { classe: 'fig-titre', texte: t(f.titre) }) : el('span'), agr]));
        var c = contenuFigure(f);
        if (c) {
            var zone = el('div', { classe: f.genre === 'image' ? 'fig-image' : 'fig-zone' }, [c]);
            if (f.genre === 'image') { zone.addEventListener('click', function () { visionner(f); }); zone.setAttribute('role', 'presentation'); }
            fig.appendChild(zone);
        }
        if (f.legende) fig.appendChild(el('figcaption', { texte: t(f.legende) }));
        return fig;
    }

    // Visionneuse : une figure (image ou schéma) en plein écran
    var visionneuse = null, focusAvantVision = null;
    function visionner(f) {
        if (!visionneuse) {
            visionneuse = el('div', { classe: 'visionneuse', id: 'visionneuse', role: 'dialog', 'aria-modal': 'true' });
            visionneuse.addEventListener('click', function (e) { if (e.target === visionneuse) fermerVision(); });
            document.body.appendChild(visionneuse);
        }
        focusAvantVision = document.activeElement;
        visionneuse.innerHTML = '';
        var ferme = el('button', { type: 'button', classe: 'fermer-vision', 'aria-label': tx('fermer'), texte: '×' });
        ferme.addEventListener('click', fermerVision);
        var c = contenuFigure(f);
        if (c && c.tagName === 'IMG') c.removeAttribute('loading');
        visionneuse.appendChild(el('div', { classe: 'vision-boite' + (f.genre === 'image' ? ' vision-image' : '') }, [
            ferme,
            f.titre ? el('h3', { texte: t(f.titre) }) : null,
            el('div', { classe: 'vision-contenu' }, [c]),
            f.legende ? el('p', { classe: 'vision-legende', texte: t(f.legende) }) : null
        ]));
        visionneuse.classList.add('ouverte');
        ferme.focus();
    }
    function fermerVision() {
        if (!visionneuse || !visionneuse.classList.contains('ouverte')) return false;
        visionneuse.classList.remove('ouverte');
        visionneuse.innerHTML = '';
        if (focusAvantVision && focusAvantVision.focus) focusAvantVision.focus();
        return true;
    }

    function grilleFigures(liste) {
        var g = el('div', { classe: 'figures' });
        liste.forEach(function (f) { g.appendChild(figure(f)); });
        return g;
    }

    function references(R) {
        var ol = el('ol', { classe: 'references' });
        R.forEach(function (r) {
            var li = el('li');
            var tete = (r.auteurs ? r.auteurs + ' ' : '') + (r.annee ? '(' + r.annee + '). ' : '');
            if (tete) li.appendChild(document.createTextNode(tete));
            li.appendChild(r.lien ? el('a', { href: r.lien, target: '_blank', rel: 'noopener', texte: r.titre }) : el('cite', { texte: r.titre }));
            if (r.lieu) li.appendChild(document.createTextNode('. ' + r.lieu + '.'));
            if (r.role) li.appendChild(el('span', { classe: 'ref-role', texte: t(r.role) }));
            ol.appendChild(li);
        });
        return ol;
    }

    // ---------- Fenêtre : lecture + fiche ----------
    var sommaire = null;
    function section(titre, contenu, ancre) {
        var f = $('#fiche');
        var h = el('h3', { texte: t(titre) });
        if (ancre) {
            h.id = 'f-' + ancre;
            if (sommaire) {
                var a = el('a', { href: '#f-' + ancre, texte: t(titre) });
                a.addEventListener('click', function (e) {
                    e.preventDefault();
                    var m = $('#modale');
                    m.scrollTo({ top: h.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 16, behavior: 'smooth' });
                });
                sommaire.appendChild(a);
            }
        }
        f.appendChild(h);
        contenu.forEach(function (c) { if (c) f.appendChild(c); });
    }

    function lecteur(v, src) {
        var l = $('#lecteur');
        l.innerHTML = '';
        if (src) {
            var vid = el('video', { controls: '', playsinline: '', preload: 'metadata', poster: v.affiche || null });
            vid.src = src;
            l.appendChild(vid);
            return vid;
        }
        if (v.affiche) l.appendChild(el('img', { src: v.affiche, alt: t(v.titre) }));
        else l.appendChild(el('div', { classe: 'affiche-texte' }, [
            el('span', { classe: 'grand', texte: t(v.titre_affiche || v.titre) }),
            v.sous_affiche ? el('span', { classe: 'petit', texte: t(v.sous_affiche) }) : null
        ]));
        if (v.absent) l.appendChild(el('div', { classe: 'absent' }, [el('span', { texte: t(v.absent) })]));
        return null;
    }

    function ouvrir(id, versFiche, jouer) {
        var v = video(id);
        if (!v) return;
        dernierFocus = document.activeElement;
        var F = v.fiche || {};
        $('#surtitre-modale').textContent = t(v.etiquette);
        $('#titre-modale').textContent = t(v.titre);
        $('#meta-modale').textContent = metaLigne(v);
        $('#resume-modale').textContent = t(v.resume || v.accroche);
        var c = $('#citation-modale');
        if (F.citation) { c.hidden = false; c.textContent = t(F.citation); } else { c.hidden = true; }

        // Versions (v1, v2…) : boutons qui changent la vidéo du lecteur
        var vs = $('#versions-modale');
        vs.innerHTML = '';
        var lecture = lecteur(v, v.video);
        if (v.versions && v.versions.length > 1) {
            v.versions.forEach(function (ver, i) {
                var b = el('button', { type: 'button', classe: i === 0 ? 'actif' : '', texte: t(ver.nom) });
                b.addEventListener('click', function () {
                    Array.prototype.forEach.call(vs.children, function (x) { x.classList.remove('actif'); });
                    b.classList.add('actif');
                    var nv = lecteur(v, ver.video);
                    if (nv) { var p = nv.play(); if (p && p.catch) p.catch(function () {}); }
                });
                vs.appendChild(b);
            });
        }

        var hm = document.querySelector('.haut-modale');
        hm.classList.toggle('paysage', !!v.paysage);
        $('#lecteur').style.aspectRatio = v.ratio || '';

        var f = $('#fiche');
        f.innerHTML = '';
        var TX = D.page.textes;
        if (F.chapeau) f.appendChild(el('p', { classe: 'chapeau', texte: t(F.chapeau) }));
        sommaire = el('nav', { classe: 'sommaire-fiche', 'aria-label': tx('sommaire') }, [el('span', { texte: tx('sommaire') })]);
        f.appendChild(sommaire);
        if (F.demande) section(TX.f_demande, [el('p', { texte: t(F.demande) })], 'demande');
        if (F.depart) section(TX.f_depart, [el('p', { texte: t(F.depart) })]);
        if (F.methode) {
            var idees = el('div', { classe: 'idees' });
            (F.methode.idees || []).forEach(function (x, i) {
                idees.appendChild(el('div', { classe: 'idee' }, [
                    el('span', { classe: 'num', texte: String(i + 1) }),
                    el('b', { texte: t(x.titre) }),
                    el('p', { texte: t(x.texte) })
                ]));
            });
            section(TX.f_methode, [F.methode.intro ? el('p', { texte: t(F.methode.intro) }) : null, idees], 'methode');
        }
        if (F.architecture) {
            var A = F.architecture, contenu = [];
            if (A.intro) contenu.push(el('p', { texte: t(A.intro) }));
            if (A.schemas && A.schemas.length) contenu.push(grilleFigures(A.schemas.map(function (s) { return Object.assign({ large: true }, s); })));
            if (A.composants && A.composants.length) {
                var tb = el('table', { classe: 'composants' });
                tb.appendChild(el('thead', null, [el('tr', null, [
                    el('th', { scope: 'col', texte: tx('col_composant') }), el('th', { scope: 'col', texte: tx('col_role') }), el('th', { scope: 'col', texte: tx('col_ou') })
                ])]));
                var tbody = el('tbody');
                A.composants.forEach(function (c) {
                    tbody.appendChild(el('tr', null, [el('th', { scope: 'row', texte: t(c.nom) }), el('td', { texte: t(c.role) }), el('td', { texte: t(c.ou) })]));
                });
                tb.appendChild(tbody);
                contenu.push(el('h4', { texte: tx('f_composants') }));
                contenu.push(el('div', { classe: 'table-defile' }, [tb]));
            }
            section(TX.f_architecture, contenu, 'architecture');
        }
        if (F.etapes && F.etapes.length) {
            var ol = el('ol', { classe: 'etapes' });
            F.etapes.forEach(function (e) {
                var outils = el('span', { classe: 'outils' });
                (e.outils || []).forEach(function (o) { outils.appendChild(el('span', { texte: o })); });
                ol.appendChild(el('li', null, [
                    el('b', { texte: t(e.nom) }),
                    el('span', { classe: 'detail', texte: t(e.texte) }),
                    e.reglages ? el('span', { classe: 'reglages', texte: t(e.reglages) }) : null,
                    (e.outils && e.outils.length) ? outils : null,
                    (e.figures && e.figures.length) ? grilleFigures(e.figures) : null
                ]));
            });
            section(D.page.textes.f_etapes, [ol], 'etapes');
        }
        if (F.figures && F.figures.length) section(D.page.textes.f_figures, [grilleFigures(F.figures)], 'figures');
        if (F.problemes && F.problemes.length) {
            var g = el('div', { classe: 'problemes' });
            F.problemes.forEach(function (p) {
                g.appendChild(el('div', { classe: 'probleme' }, [
                    el('span', { classe: 'p', texte: t(p.p) }),
                    el('span', { classe: 'r', texte: t(p.r) })
                ]));
            });
            section(D.page.textes.f_problemes, [g], 'problemes');
        }
        if (F.chiffres && F.chiffres.length) {
            var ch = el('div', { classe: 'chiffres' });
            F.chiffres.forEach(function (x) {
                ch.appendChild(el('div', { classe: 'chiffre' }, [el('span', { classe: 'v', texte: t(x.v) }), el('span', { classe: 'k', texte: t(x.k) })]));
            });
            section(D.page.textes.f_chiffres, [ch]);
        }
        if (F.resultat) section(D.page.textes.f_resultat, [el('p', { texte: t(F.resultat) })], 'resultat');
        if (F.lexique && F.lexique.length) section(TX.f_lexique, [lexique(F.lexique)], 'lexique');
        if (F.outils && F.outils.length) {
            var po = el('div', { classe: 'etapes' });
            var w = el('div', { classe: 'outils', style: 'display:flex;flex-wrap:wrap;gap:6px' });
            F.outils.forEach(function (o) { w.appendChild(el('span', { classe: 'puce-outil', texte: o })); });
            po.appendChild(w);
            section(D.page.textes.f_outils, [po]);
        }
        if (F.references && F.references.length) section(D.page.textes.f_references, [references(F.references)], 'references');
        if (sommaire.children.length < 3) sommaire.remove();
        sommaire = null;
        if (F.note) f.appendChild(el('p', { classe: 'note-droits', texte: t(F.note) }));

        var m = $('#modale');
        m.classList.add('ouverte');
        m.scrollTop = 0;
        document.body.classList.add('modale-ouverte');
        $('#video-tete').pause();
        history.replaceState(null, '', '#' + id);
        $('#fermer-modale').focus();
        if (versFiche) setTimeout(function () { m.scrollTo({ top: $('#fiche').offsetTop - 20, behavior: 'smooth' }); }, 60);
        if (jouer && lecture) { var p = lecture.play(); if (p && p.catch) p.catch(function () {}); }
    }

    function fermer() {
        var m = $('#modale');
        if (!m.classList.contains('ouverte')) return;
        Array.prototype.forEach.call(m.querySelectorAll('video'), function (x) { x.pause(); });
        m.classList.remove('ouverte');
        document.body.classList.remove('modale-ouverte');
        history.replaceState(null, '', location.pathname + location.search);
        var p = $('#video-tete').play(); if (p && p.catch) p.catch(function () {});
        if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
    }

    // ---------- Montage ----------
    function tout() {
        textesFixes();
        remplirTete();
        remplirRangees();
        remplirPrincipe();
    }

    Array.prototype.forEach.call(document.querySelectorAll('.langue button'), function (b) {
        b.addEventListener('click', function () {
            langue = b.getAttribute('data-langue');
            localStorage.setItem('realisations-langue', langue);
            var ouverte = $('#modale').classList.contains('ouverte') ? location.hash.slice(1) : null;
            tout();
            if (ouverte) ouvrir(ouverte);
        });
    });

    $('#regarder-tete').addEventListener('click', function () { ouvrir(tete.id, false, true); });
    $('#fiche-tete').addEventListener('click', function () { ouvrir(tete.id, true); });
    $('#son-tete').addEventListener('click', function () {
        // Le son de la vidéo de tête : activer ou couper, sans quitter la page
        var v = $('#video-tete');
        v.muted = !v.muted;
        if (!v.muted) { v.currentTime = 0; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        majBoutonSon();
    });
    $('#fermer-modale').addEventListener('click', fermer);
    $('#modale').addEventListener('click', function (e) { if (e.target === $('#modale')) fermer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (!fermerVision()) fermer(); } });
    window.addEventListener('scroll', function () { $('#barre').classList.toggle('pleine', window.scrollY > 40); }, { passive: true });

    tout();
    if (location.hash.length > 1 && video(location.hash.slice(1))) ouvrir(location.hash.slice(1));
    window.addEventListener('hashchange', function () {
        var id = location.hash.slice(1);
        if (id && video(id)) ouvrir(id);
    });
})();
