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
        if (v.date) bouts.push(t(v.date));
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
        $('#son-tete').setAttribute('aria-label', t(D.page.textes.son));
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
        $('#principe-intro').textContent = t(D.principe.intro);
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

    function rendreSchema(s) {
        switch (s.type) {
            case 'chaine': return schemaChaine(s);
            case 'fenetres': return schemaFenetres(s);
            case 'barres': return schemaBarres(s);
            case 'frise': return schemaFrise(s);
            case 'debruitage': return schemaDebruitage(s);
            default: return el('div');
        }
    }

    function figure(f) {
        var fig = el('figure', { classe: 'figure' + (f.large ? ' large' : '') + (f.genre === 'schema' ? ' fig-schema' : '') });
        if (f.titre) fig.appendChild(el('div', { classe: 'fig-titre', texte: t(f.titre) }));
        if (f.genre === 'image' && f.src) {
            fig.appendChild(el('a', { href: f.src, target: '_blank', rel: 'noopener', classe: 'fig-image', title: tx('agrandir') }, [
                el('img', { src: f.src, alt: t(f.alt || f.legende), loading: 'lazy' })
            ]));
        } else if (f.genre === 'schema' && f.schema) {
            fig.appendChild(rendreSchema(f.schema));
        }
        if (f.legende) fig.appendChild(el('figcaption', { texte: t(f.legende) }));
        return fig;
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
    function section(titre, contenu) {
        var f = $('#fiche');
        f.appendChild(el('h3', { texte: t(titre) }));
        contenu.forEach(function (c) { f.appendChild(c); });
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

        var f = $('#fiche');
        f.innerHTML = '';
        if (F.demande) section(D.page.textes.f_demande, [el('p', { texte: t(F.demande) })]);
        if (F.depart) section(D.page.textes.f_depart, [el('p', { texte: t(F.depart) })]);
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
            section(D.page.textes.f_etapes, [ol]);
        }
        if (F.figures && F.figures.length) section(D.page.textes.f_figures, [grilleFigures(F.figures)]);
        if (F.problemes && F.problemes.length) {
            var g = el('div', { classe: 'problemes' });
            F.problemes.forEach(function (p) {
                g.appendChild(el('div', { classe: 'probleme' }, [
                    el('span', { classe: 'p', texte: t(p.p) }),
                    el('span', { classe: 'r', texte: t(p.r) })
                ]));
            });
            section(D.page.textes.f_problemes, [g]);
        }
        if (F.chiffres && F.chiffres.length) {
            var ch = el('div', { classe: 'chiffres' });
            F.chiffres.forEach(function (x) {
                ch.appendChild(el('div', { classe: 'chiffre' }, [el('span', { classe: 'v', texte: t(x.v) }), el('span', { classe: 'k', texte: t(x.k) })]));
            });
            section(D.page.textes.f_chiffres, [ch]);
        }
        if (F.resultat) section(D.page.textes.f_resultat, [el('p', { texte: t(F.resultat) })]);
        if (F.outils && F.outils.length) {
            var po = el('div', { classe: 'etapes' });
            var w = el('div', { classe: 'outils', style: 'display:flex;flex-wrap:wrap;gap:6px' });
            F.outils.forEach(function (o) { w.appendChild(el('span', { classe: 'puce-outil', texte: o })); });
            po.appendChild(w);
            section(D.page.textes.f_outils, [po]);
        }
        if (F.references && F.references.length) section(D.page.textes.f_references, [references(F.references)]);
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
        // Le son de la tête : on ouvre la vraie vidéo, avec ses commandes
        ouvrir(tete.id, false, true);
    });
    $('#fermer-modale').addEventListener('click', fermer);
    $('#modale').addEventListener('click', function (e) { if (e.target === $('#modale')) fermer(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermer(); });
    window.addEventListener('scroll', function () { $('#barre').classList.toggle('pleine', window.scrollY > 40); }, { passive: true });

    tout();
    if (location.hash.length > 1 && video(location.hash.slice(1))) ouvrir(location.hash.slice(1));
})();
