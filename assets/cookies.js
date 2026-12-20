/* =============================================================
   LES COMPAGNONS BERTHAUX — Bandeau cookies, partagé par TOUTES les pages
   -------------------------------------------------------------
   Ce fichier écrit le bandeau dans la page et gère les boutons.
   Les styles sont dans assets/site.css (et, pour la page d'accueil
   qui a son CSS écrit dans la page, dans son bloc <style>).

   Aspect : bannière fine en bas de page. Jamais de pop-up plein écran.

   Le choix du visiteur est mémorisé dans localStorage, sous la clé
   berthaux_consent : { necessary, analytics, marketing, ts }.

   Mode Consentement de Google (Consent Mode v2) :
     - le refus par défaut est posé TOUT EN HAUT de chaque page, dans un
       petit bloc <script> placé AVANT Google Tag Manager — c'est
       obligatoire, sinon GTM démarre avant de connaître le choix ;
     - ici, on ne fait que l'« update » quand le visiteur clique.

   Aucun code de conversion Google Ads n'est chargé par ce fichier :
   tout passe par le conteneur GTM-TT89NBWT.
   ============================================================= */
(function () {
  'use strict';

  var CLE = 'berthaux_consent';

  /* ---------- Mémoire du choix ---------- */
  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE) || 'null'); }
    catch (e) { return null; }
  }
  function ecrire(c) {
    c.ts = Date.now();
    try { localStorage.setItem(CLE, JSON.stringify(c)); } catch (e) {}
  }

  /* ---------- Transmission du choix à Google Tag Manager ---------- */
  function appliquer(c) {
    window.dataLayer = window.dataLayer || [];
    var gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    gtag('consent', 'update', {
      'ad_storage':         c.marketing ? 'granted' : 'denied',
      'ad_user_data':       c.marketing ? 'granted' : 'denied',
      'ad_personalization': c.marketing ? 'granted' : 'denied',
      'analytics_storage':  c.analytics ? 'granted' : 'denied'
    });
    // Événement utilisable comme déclencheur dans GTM si besoin.
    window.dataLayer.push({
      event: 'consentement_cookies',
      consentement_mesure: c.analytics ? 'accepte' : 'refuse',
      consentement_publicite: c.marketing ? 'accepte' : 'refuse'
    });
  }

  /* ---------- Balisage du bandeau ---------- */
  var MARQUAGE =
    '<div class="consent-backdrop" id="consentModal" role="dialog" aria-labelledby="consentTitle" aria-describedby="consentDesc">' +
      '<div class="consent-card">' +
        '<div class="head">' +
          '<div class="ico">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5z"/><circle cx="8.5" cy="11" r="1"/><circle cx="16" cy="13.5" r="1"/><circle cx="11.5" cy="16.5" r="1"/>' +
            '</svg>' +
          '</div>' +
          '<div>' +
            '<div class="lbl">Confidentialité · RGPD</div>' +
            '<h2 id="consentTitle">Avant de continuer — votre vie privée</h2>' +
          '</div>' +
        '</div>' +
        '<div class="body">' +
          '<p id="consentDesc">Nous utilisons des cookies <b>nécessaires</b> et, avec votre accord, de <b>mesure d’audience</b> et de <b>publicité</b> (Google&nbsp;Ads, Meta). En savoir plus : <a href="/politique-confidentialite.html">politique de confidentialité</a>.</p>' +
          '<div class="consent-cats" id="consentCats">' +
            '<div class="consent-cat">' +
              '<span class="name">Strictement nécessaires</span>' +
              '<button class="tgl" type="button" aria-pressed="true" aria-disabled="true" aria-label="Cookies nécessaires (toujours actifs)"></button>' +
              '<span class="desc">Indispensables au fonctionnement du site (sécurité, formulaire de contact, préférences). Pas de désactivation possible.</span>' +
            '</div>' +
            '<div class="consent-cat">' +
              '<span class="name">Mesure d’audience</span>' +
              '<button class="tgl" type="button" aria-pressed="false" data-cat="analytics" aria-label="Activer la mesure d’audience"></button>' +
              '<span class="desc">Statistiques anonymisées de visite (Google Analytics) pour comprendre quelles pages sont utiles et corriger les bugs.</span>' +
            '</div>' +
            '<div class="consent-cat">' +
              '<span class="name">Publicité &amp; marketing</span>' +
              '<button class="tgl" type="button" aria-pressed="false" data-cat="marketing" aria-label="Activer la publicité"></button>' +
              '<span class="desc">Mesure de conversion Google Ads et Meta Pixel — pour ne pas vous montrer la même pub plusieurs fois et évaluer l’efficacité de nos campagnes.</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="actions">' +
          '<button type="button" class="btn btn-ghost" id="cBtnReject">Tout refuser</button>' +
          '<button type="button" class="btn btn-red" id="cBtnAccept">Tout accepter</button>' +
          '<div class="row-2">' +
            '<button type="button" class="link" id="cBtnCustomize">Personnaliser mes choix</button>' +
            '<button type="button" class="link" id="cBtnSave" style="display:none;color:var(--navy);font-weight:700">Enregistrer mes préférences</button>' +
          '</div>' +
        '</div>' +
        '<div class="foot-links">Responsable : Les Compagnons Berthaux · <a href="/politique-confidentialite.html">Politique de confidentialité</a> · <a href="/mentions-legales.html">Mentions légales</a></div>' +
      '</div>' +
    '</div>' +
    '<button type="button" class="consent-reopen" id="consentReopen" aria-label="Gérer mes préférences cookies" title="Gérer mes cookies">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5z"/><circle cx="8.5" cy="11" r="1"/><circle cx="16" cy="13.5" r="1"/><circle cx="11.5" cy="16.5" r="1"/>' +
      '</svg>' +
    '</button>';

  function demarrer() {
    // Sécurité : si un bandeau est déjà dans la page, on ne double pas.
    if (document.getElementById('consentModal')) return;

    var hote = document.createElement('div');
    hote.innerHTML = MARQUAGE;
    while (hote.firstChild) document.body.appendChild(hote.firstChild);

    var modal        = document.getElementById('consentModal');
    var cats         = document.getElementById('consentCats');
    var reopen       = document.getElementById('consentReopen');
    var btnAccept    = document.getElementById('cBtnAccept');
    var btnReject    = document.getElementById('cBtnReject');
    var btnCustomize = document.getElementById('cBtnCustomize');
    var btnSave      = document.getElementById('cBtnSave');

    function montrer() { modal.classList.add('show'); }
    function cacher()  { modal.classList.remove('show'); reopen.classList.add('ready'); }

    function poserInterrupteurs(c) {
      cats.querySelectorAll('.tgl[data-cat]').forEach(function (t) {
        t.setAttribute('aria-pressed', c[t.dataset.cat] ? 'true' : 'false');
      });
    }

    cats.querySelectorAll('.tgl[data-cat]').forEach(function (t) {
      t.addEventListener('click', function () {
        if (t.getAttribute('aria-disabled') === 'true') return;
        t.setAttribute('aria-pressed', t.getAttribute('aria-pressed') !== 'true' ? 'true' : 'false');
      });
    });

    btnAccept.addEventListener('click', function () {
      var c = { necessary: true, analytics: true, marketing: true };
      ecrire(c); appliquer(c); cacher();
    });
    btnReject.addEventListener('click', function () {
      var c = { necessary: true, analytics: false, marketing: false };
      ecrire(c); appliquer(c); cacher();
    });
    btnCustomize.addEventListener('click', function () {
      cats.classList.add('show');
      btnCustomize.style.display = 'none';
      btnSave.style.display = 'inline-flex';
    });
    btnSave.addEventListener('click', function () {
      var c = {
        necessary: true,
        analytics: cats.querySelector('.tgl[data-cat="analytics"]').getAttribute('aria-pressed') === 'true',
        marketing: cats.querySelector('.tgl[data-cat="marketing"]').getAttribute('aria-pressed') === 'true'
      };
      ecrire(c); appliquer(c); cacher();
    });
    reopen.addEventListener('click', function () {
      var c = lire() || { necessary: true, analytics: false, marketing: false };
      poserInterrupteurs(c);
      cats.classList.add('show');
      btnCustomize.style.display = 'none';
      btnSave.style.display = 'inline-flex';
      montrer();
    });

    // Lien « Gérer mes cookies » s'il existe dans le pied de page
    var fc = document.getElementById('footerCookies');
    if (fc) fc.addEventListener('click', function (e) { e.preventDefault(); reopen.click(); });

    // Décision au chargement
    var choix = lire();
    if (choix) {
      // Le refus/accord par défaut a déjà été posé en haut de page à partir de
      // localStorage : inutile de renvoyer un update, on affiche juste le bouton.
      reopen.classList.add('ready');
    } else {
      montrer();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }
})();
