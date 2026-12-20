/* =============================================================
   LES COMPAGNONS BERTHAUX — Script commun aux pages de destination
   (urgence-fuite-toiture.html, renovation-toiture-charpente.html)

   Reprend À L'IDENTIQUE le comportement de la page d'accueil :
     1. accordéon FAQ ;
     2. formulaire de devis FormSubmit en AJAX, avec le honeypot
        inversé _honey (vidé ici, donc seuls les navigateurs qui
        exécutent ce script peuvent envoyer le formulaire) ;
     3. événement generate_lead (gtag + dataLayer GTM) à la
        soumission réussie — NE PAS MODIFIER, il sert au suivi
        des conversions Google Ads ;
     4. événement de conversion sur chaque lien tel:.
   ============================================================= */
(function () {
  'use strict';

  /* ---------- 1. Accordéon FAQ ---------- */
  var items = document.querySelectorAll('.faq-item');
  items.forEach(function (item) {
    var btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        if (o !== item) o.classList.remove('open');
      });
      item.classList.toggle('open', !open);
    });
  });
  if (items.length) items[0].classList.add('open');

  /* ---------- 2. Formulaire de devis ---------- */
  var form = document.getElementById('quoteForm');
  if (form) {
    // Honeypot inversé : le champ part rempli dans le HTML, on le vide ici.
    var honeyField = form.querySelector('[name="_honey"]');
    if (honeyField) honeyField.value = '';

    var formLoadedAt = Date.now();
    var userInteracted = false;
    // Verrou : une fois la demande partie, plus aucun second envoi n'est possible.
    // Évite les doublons d'email ET les doublons d'événement generate_lead.
    var demandeDejaEnvoyee = false;
    form.addEventListener('focusin', function () { userInteracted = true; }, { once: true });

    function setErr(el, msg) {
      el.style.borderColor = 'var(--red)';
      el.setAttribute('aria-invalid', 'true');
      var f = el.closest('.f-field');
      if (!f) return;
      var m = f.querySelector('.field-err');
      if (!m) {
        m = document.createElement('div');
        m.className = 'field-err';
        m.style.cssText = 'color:var(--red);font-size:12.5px;margin-top:5px;font-weight:600';
        f.appendChild(m);
      }
      m.textContent = msg;
    }
    function clearErr(el) {
      el.style.borderColor = '';
      el.removeAttribute('aria-invalid');
      var f = el.closest('.f-field');
      if (!f) return;
      var m = f.querySelector('.field-err');
      if (m) m.remove();
    }

    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('input', function () { userInteracted = true; if (el.value.trim()) clearErr(el); });
      el.addEventListener('change', function () { userInteracted = true; if (el.value.trim()) clearErr(el); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (demandeDejaEnvoyee) return;   // verrou anti-doublon
      var ok = true;
      var firstBad = null;

      form.querySelectorAll('[required]').forEach(function (el) {
        if (!el.value.trim()) {
          setErr(el, 'Ce champ est obligatoire.');
          ok = false;
          if (!firstBad) firstBad = el;
        } else { clearErr(el); }
      });

      var emailEl = form.querySelector('[name="email"]');
      if (emailEl && emailEl.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(emailEl.value.trim())) {
        setErr(emailEl, 'Adresse email invalide — vérifiez la saisie.');
        ok = false; if (!firstBad) firstBad = emailEl;
      }

      var telEl = form.querySelector('[name="tel"]');
      if (telEl && telEl.value.trim() && telEl.value.replace(/\D/g, '').length < 9) {
        setErr(telEl, 'Numéro de téléphone incomplet.');
        ok = false; if (!firstBad) firstBad = telEl;
      }

      if (!ok) { if (firstBad) firstBad.focus(); return; }

      // Robots : honeypot rempli, envoi trop rapide, ou aucune interaction.
      var honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) { return; }
      if (Date.now() - formLoadedAt < 3000) { return; }
      if (!userInteracted) { return; }

      var btn = form.querySelector('button[type="submit"]');
      var originalLabel = btn ? btn.innerHTML : '';
      if (btn) { btn.disabled = true; btn.innerHTML = 'Envoi en cours…'; }

      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, json: j }; });
        })
        .then(function (res) {
          if (!res.ok) throw new Error('FormSubmit error');

          var success = document.getElementById('formSuccess');
          if (success) {
            success.classList.add('show');
            window.scrollTo({
              top: success.getBoundingClientRect().top + window.scrollY - 120,
              behavior: 'smooth'
            });
          }

          // === Suivi de conversion : UNIQUEMENT via Google Tag Manager ===
          // Aucun code de conversion Google Ads en direct : c'est le conteneur
          // GTM-TT89NBWT qui déclenche la conversion sur cet événement.
          // Un seul push, et seulement ici, après un envoi réellement réussi.
          demandeDejaEnvoyee = true;
          if (typeof fbq === 'function') { fbq('track', 'Lead'); }
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({
            event: 'generate_lead',
            form_id: 'quoteForm',
            value: 1.0,
            currency: 'EUR'
          });
        })
        .catch(function () {
          if (btn) { btn.disabled = false; btn.innerHTML = originalLabel; }
          alert("Désolé, l'envoi a échoué. Merci de réessayer ou de nous appeler au 06 22 22 96 48.");
        });
    });
  }

  /* ---------- 3. Clic téléphone : signal envoyé à GTM ---------- */
  document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
    a.addEventListener('click', function () {
      if (typeof fbq === 'function') { fbq('track', 'Contact'); }
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: 'phone_call',
        phone_number: a.getAttribute('href').replace('tel:', ''),
        value: 1.0,
        currency: 'EUR'
      });
    });
  });
})();
