(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var lang = document.documentElement.lang === 'en' ? 'en' : 'nl';
  var T = {
    nl: { sending: 'Versturen…', err: 'Er ging iets mis. Probeer het opnieuw of mail ons op info@werklinks.nl.', invalid: 'Controleer de gemarkeerde velden.', kvk: 'Vul een geldig KvK-nummer van 8 cijfers in.', rate: 'U heeft al meerdere berichten verstuurd. Probeer het later opnieuw of mail ons.' },
    en: { sending: 'Sending…', err: 'Something went wrong. Please try again or email info@werklinks.nl.', invalid: 'Please check the highlighted fields.', kvk: 'Please enter a valid 8-digit KvK number.', rate: 'You have already sent several messages. Please try again later or email us.' }
  }[lang];

  Array.prototype.forEach.call(document.querySelectorAll('form.wl-form'), function (form) {
    var msg = form.querySelector('.form-msg');
    var btn = form.querySelector('button[type=submit]');
    var label = btn.getAttribute('data-label') || btn.textContent;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'form-msg';
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.consent = form.consent.checked;
      data.lang = lang;
      btn.disabled = true;
      btn.textContent = T.sending;
      fetch(form.getAttribute('data-endpoint'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
        .then(function (r) { return r.json().then(function (j) { return { status: r.status, j: j }; }); })
        .then(function (res) {
          if (res.j && res.j.ok) {
            var thanks = form.getAttribute('data-thanks');
            window.location.href = thanks + (thanks.indexOf('?') >= 0 ? '&' : '?') + 'ref=' + encodeURIComponent(res.j.reference || '');
            return;
          }
          var m = T.err;
          if (res.status === 429) m = T.rate;
          else if (res.j && res.j.error === 'invalid') m = (res.j.fields || []).indexOf('kvk') >= 0 ? T.kvk : T.invalid;
          throw new Error(m);
        })
        .catch(function (err) {
          msg.textContent = err.message || T.err;
          msg.className = 'form-msg error';
          btn.disabled = false;
          btn.textContent = label;
        });
    });
  });
})();
