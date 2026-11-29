(function () {
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.querySelector('.menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var form = document.querySelector('form.quote');
  if (!form) return;
  var msg = form.querySelector('.form-msg');
  var btn = form.querySelector('button[type=submit]');
  var lang = document.documentElement.lang === 'en' ? 'en' : 'nl';
  var T = {
    nl: { sending: 'Versturen…', send: 'Offerte aanvragen', err: 'Er ging iets mis. Probeer het opnieuw of mail ons op offerte@werklinks.nl.', invalid: 'Controleer de gemarkeerde velden.' },
    en: { sending: 'Sending…', send: 'Request a quote', err: 'Something went wrong. Please try again or email offerte@werklinks.nl.', invalid: 'Please check the highlighted fields.' }
  }[lang];

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.className = 'form-msg';
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    var data = Object.fromEntries(new FormData(form).entries());
    data.consent = form.consent.checked;
    data.lang = lang;
    btn.disabled = true;
    btn.textContent = T.sending;
    fetch('/api/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (res.ok && res.j.ok) {
          window.location.href = form.dataset.thanks + '?ref=' + encodeURIComponent(res.j.reference || '');
        } else {
          throw new Error(res.j && res.j.error === 'invalid' ? T.invalid : T.err);
        }
      })
      .catch(function (err) {
        msg.textContent = err.message || T.err;
        msg.className = 'form-msg error';
        btn.disabled = false;
        btn.textContent = T.send;
      });
  });
})();
