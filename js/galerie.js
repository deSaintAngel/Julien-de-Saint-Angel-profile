// Banque d'images des projets (15/12/2026, v2) : un bouton par projet ouvre une visionneuse plein écran.
// Chaque galerie est rangée en parties (« Le logiciel », puis « Réalisé avec ») : onglets en haut, vignettes groupées en bas.
// Les images et leurs légendes sont dans js/galeries-data.js
//   window.GALERIES = {cle: [{src, mini, partie, titre_fr, fr, titre_en, en}]}
//   window.GALERIES_PARTIES = {partie: {fr, en}}
(function () {
    'use strict';

    var NOMS = {
        komusik: { fr: 'Komusik', en: 'Komusik' },
        agent3d: { fr: 'Agent 3D', en: 'Agent 3D' },
        generatif: { fr: 'Studio génératif', en: 'Generative studio' },
        lismoi: { fr: 'Lis-moi', en: 'Lis-moi' }
    };
    var TEXTES = {
        fr: { agrandir: 'Voir en taille réelle', fermer: 'Fermer', prec: 'Image précédente', suiv: 'Image suivante', banque: "Banque d'images" },
        en: { agrandir: 'View full size', fermer: 'Close', prec: 'Previous image', suiv: 'Next image', banque: 'Image gallery' }
    };

    var etat = { cle: null, i: 0 };
    var fenetre, nom, onglets, image, partie, titre, legende, compteur, agrandir, vignettes, precedent, suivant, fermerBtn;

    function enAnglais() {
        var en = document.getElementById('en-content');
        return !!en && en.style.display !== 'none';
    }

    function langue() { return enAnglais() ? 'en' : 'fr'; }

    function libellePartie(p) {
        var P = window.GALERIES_PARTIES || {};
        return (P[p] && P[p][langue()]) || '';
    }

    function construire() {
        if (fenetre) return;
        fenetre = document.createElement('div');
        fenetre.className = 'galerie-fenetre';
        fenetre.setAttribute('role', 'dialog');
        fenetre.setAttribute('aria-modal', 'true');
        fenetre.innerHTML =
            '<div class="galerie-entete">' +
            '  <strong class="galerie-nom"></strong>' +
            '  <div class="galerie-onglets" role="tablist"></div>' +
            '  <button type="button" class="galerie-fermer">&times;</button>' +
            '</div>' +
            '<button type="button" class="galerie-fleche galerie-precedent">&#8249;</button>' +
            '<figure class="galerie-scene">' +
            '  <img class="galerie-image" alt="">' +
            '  <figcaption>' +
            '    <span class="galerie-partie"></span>' +
            '    <strong class="galerie-titre"></strong>' +
            '    <span class="galerie-legende"></span>' +
            '    <span class="galerie-bas"><span class="galerie-compteur"></span>' +
            '    <a class="galerie-agrandir" target="_blank" rel="noopener"></a></span>' +
            '  </figcaption>' +
            '</figure>' +
            '<button type="button" class="galerie-fleche galerie-suivant">&#8250;</button>' +
            '<div class="galerie-vignettes"></div>';
        document.body.appendChild(fenetre);
        nom = fenetre.querySelector('.galerie-nom');
        onglets = fenetre.querySelector('.galerie-onglets');
        image = fenetre.querySelector('.galerie-image');
        partie = fenetre.querySelector('.galerie-partie');
        titre = fenetre.querySelector('.galerie-titre');
        legende = fenetre.querySelector('.galerie-legende');
        compteur = fenetre.querySelector('.galerie-compteur');
        agrandir = fenetre.querySelector('.galerie-agrandir');
        vignettes = fenetre.querySelector('.galerie-vignettes');
        precedent = fenetre.querySelector('.galerie-precedent');
        suivant = fenetre.querySelector('.galerie-suivant');
        fermerBtn = fenetre.querySelector('.galerie-fermer');

        fermerBtn.addEventListener('click', fermer);
        precedent.addEventListener('click', function () { aller(etat.i - 1); });
        suivant.addEventListener('click', function () { aller(etat.i + 1); });
        // Clic sur le fond sombre (hors image, texte et boutons) : fermer
        fenetre.addEventListener('click', function (e) {
            if (e.target === fenetre || e.target.classList.contains('galerie-scene')) fermer();
        });
        // Glisser au doigt : image suivante / précédente
        var x0 = null;
        image.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
        image.addEventListener('touchend', function (e) {
            if (x0 === null) return;
            var dx = e.changedTouches[0].clientX - x0;
            x0 = null;
            if (Math.abs(dx) > 40) aller(etat.i + (dx < 0 ? 1 : -1));
        });
        document.addEventListener('keydown', function (e) {
            if (!fenetre.classList.contains('ouverte')) return;
            if (e.key === 'Escape') fermer();
            else if (e.key === 'ArrowRight') aller(etat.i + 1);
            else if (e.key === 'ArrowLeft') aller(etat.i - 1);
        });
    }

    function images() {
        return (window.GALERIES && window.GALERIES[etat.cle]) || [];
    }

    function aller(i) {
        var liste = images();
        if (!liste.length) return;
        etat.i = (i + liste.length) % liste.length;
        var im = liste[etat.i], en = enAnglais(), t = TEXTES[langue()];
        image.src = im.src;
        image.alt = (en ? im.titre_en : im.titre_fr) || '';
        partie.textContent = libellePartie(im.partie);
        partie.className = 'galerie-partie galerie-partie-' + (im.partie || 'autre');
        titre.textContent = (en ? im.titre_en : im.titre_fr) || '';
        legende.textContent = (en ? im.en : im.fr) || '';
        compteur.textContent = (etat.i + 1) + ' / ' + liste.length;
        agrandir.href = im.src;
        agrandir.textContent = t.agrandir + ' ↗';
        Array.prototype.forEach.call(onglets.children, function (b) {
            var actif = b.getAttribute('data-partie') === im.partie;
            b.classList.toggle('active', actif);
            b.setAttribute('aria-selected', actif ? 'true' : 'false');
        });
        Array.prototype.forEach.call(vignettes.querySelectorAll('.galerie-vignette'), function (b, j) {
            b.classList.toggle('active', j === etat.i);
            if (j === etat.i && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
        });
        // Précharger la suivante
        var suiv = liste[(etat.i + 1) % liste.length];
        if (suiv) { var p = new Image(); p.src = suiv.src; }
    }

    function ouvrir(cle) {
        construire();
        etat.cle = cle;
        var liste = images(), en = enAnglais(), lg = langue(), t = TEXTES[lg];
        fenetre.setAttribute('aria-label', t.banque);
        fermerBtn.setAttribute('aria-label', t.fermer);
        precedent.setAttribute('aria-label', t.prec);
        suivant.setAttribute('aria-label', t.suiv);
        nom.textContent = (NOMS[cle] && NOMS[cle][lg]) || '';

        // Onglets : une partie = un onglet, qui mène à sa première image
        onglets.innerHTML = '';
        var vues = [];
        liste.forEach(function (im, j) {
            if (vues.indexOf(im.partie) !== -1) return;
            vues.push(im.partie);
            var n = liste.filter(function (x) { return x.partie === im.partie; }).length;
            var b = document.createElement('button');
            b.type = 'button';
            b.setAttribute('role', 'tab');
            b.setAttribute('data-partie', im.partie);
            b.textContent = libellePartie(im.partie) + ' · ' + n;
            b.addEventListener('click', function () { aller(j); });
            onglets.appendChild(b);
        });

        // Vignettes, groupées par partie
        vignettes.innerHTML = '';
        var derniere = null;
        liste.forEach(function (im, j) {
            if (im.partie !== derniere) {
                derniere = im.partie;
                var g = document.createElement('span');
                g.className = 'galerie-groupe';
                g.textContent = libellePartie(im.partie);
                vignettes.appendChild(g);
            }
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'galerie-vignette';
            b.setAttribute('aria-label', (en ? im.titre_en : im.titre_fr) || ('Image ' + (j + 1)));
            b.title = (en ? im.titre_en : im.titre_fr) || '';
            var v = document.createElement('img');
            v.src = im.mini || im.src;
            v.alt = '';
            v.loading = 'lazy';
            b.appendChild(v);
            b.addEventListener('click', function () { aller(j); });
            vignettes.appendChild(b);
        });
        var une = liste.length > 1;
        precedent.style.display = une ? '' : 'none';
        suivant.style.display = une ? '' : 'none';
        fenetre.classList.add('ouverte');
        document.body.classList.add('galerie-sans-defilement');
        aller(0);
        fermerBtn.focus();
    }

    function fermer() {
        if (!fenetre) return;
        fenetre.classList.remove('ouverte');
        document.body.classList.remove('galerie-sans-defilement');
        image.removeAttribute('src');
    }

    // Boutons « Banque d'images » : placés dans le résumé d'une fiche, ils ne doivent pas la déplier
    document.addEventListener('click', function (e) {
        var b = e.target.closest && e.target.closest('.projet-galerie-btn');
        if (!b) return;
        e.preventDefault();
        e.stopPropagation();
        ouvrir(b.getAttribute('data-galerie'));
    }, true);

    window.ouvrirGalerie = ouvrir;
})();
