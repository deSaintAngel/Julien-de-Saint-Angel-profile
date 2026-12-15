// Banque d'images des projets (15/12/2026) : un bouton par projet ouvre une visionneuse plein écran.
// Les images et leurs légendes sont dans js/galeries-data.js (window.GALERIES = {cle: [{src, mini, fr, en, titre_fr, titre_en}]}).
(function () {
    'use strict';

    var etat = { cle: null, i: 0 };
    var fenetre, image, titre, legende, compteur, vignettes, precedent, suivant;

    function enAnglais() {
        var en = document.getElementById('en-content');
        return !!en && en.style.display !== 'none';
    }

    function construire() {
        if (fenetre) return;
        fenetre = document.createElement('div');
        fenetre.className = 'galerie-fenetre';
        fenetre.setAttribute('role', 'dialog');
        fenetre.setAttribute('aria-modal', 'true');
        fenetre.setAttribute('aria-label', "Banque d'images");
        fenetre.innerHTML =
            '<button type="button" class="galerie-fermer" aria-label="Fermer">&times;</button>' +
            '<button type="button" class="galerie-fleche galerie-precedent" aria-label="Image précédente">&#8249;</button>' +
            '<figure class="galerie-scene">' +
            '  <img class="galerie-image" alt="">' +
            '  <figcaption><strong class="galerie-titre"></strong> <span class="galerie-legende"></span>' +
            '  <span class="galerie-compteur"></span></figcaption>' +
            '</figure>' +
            '<button type="button" class="galerie-fleche galerie-suivant" aria-label="Image suivante">&#8250;</button>' +
            '<div class="galerie-vignettes"></div>';
        document.body.appendChild(fenetre);
        image = fenetre.querySelector('.galerie-image');
        titre = fenetre.querySelector('.galerie-titre');
        legende = fenetre.querySelector('.galerie-legende');
        compteur = fenetre.querySelector('.galerie-compteur');
        vignettes = fenetre.querySelector('.galerie-vignettes');
        precedent = fenetre.querySelector('.galerie-precedent');
        suivant = fenetre.querySelector('.galerie-suivant');

        fenetre.querySelector('.galerie-fermer').addEventListener('click', fermer);
        precedent.addEventListener('click', function () { aller(etat.i - 1); });
        suivant.addEventListener('click', function () { aller(etat.i + 1); });
        // Clic sur le fond sombre (hors image et boutons) : fermer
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
        var im = liste[etat.i], en = enAnglais();
        image.src = im.src;
        image.alt = (en ? im.titre_en : im.titre_fr) || '';
        titre.textContent = (en ? im.titre_en : im.titre_fr) || '';
        legende.textContent = (en ? im.en : im.fr) || '';
        compteur.textContent = (etat.i + 1) + ' / ' + liste.length;
        Array.prototype.forEach.call(vignettes.children, function (b, j) {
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
        var liste = images(), en = enAnglais();
        vignettes.innerHTML = '';
        liste.forEach(function (im, j) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'galerie-vignette';
            b.setAttribute('aria-label', (en ? im.titre_en : im.titre_fr) || ('Image ' + (j + 1)));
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
        fenetre.querySelector('.galerie-fermer').focus();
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
