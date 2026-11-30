/* ==========================================================================
   Rulf & Daughters — the reservation form on the Hebrew page (il/index.html)

   What this file does:
   1. A click on a size card ticks that size in the form.
   2. It checks the form before sending and shows a Hebrew message if
      something is missing.
   3. It sends the form to MailerLite and shows the thank-you message.
   4. It counts two things with Umami, if the Umami tag in index.html is
      switched on: a click on a size card and a sent form. Only the size
      (30g or 60g) goes with them. The name and the email never do.

   All wording lives in index.html, not here. The address the form is sent
   to is the "action" of the <form> tag in index.html.

   Without JavaScript the page still works: the cards are plain links to the
   form, and the browser sends the form to MailerLite by itself.
   ========================================================================== */

(function () {
  'use strict';

  var form = document.getElementById('reserve-form');
  if (!form) {
    return;
  }

  var body = document.getElementById('reserve-body');
  var done = document.getElementById('reserve-done');
  var errorBox = document.getElementById('reserve-error');
  var nameInput = document.getElementById('reserve-name');
  var emailInput = document.getElementById('reserve-email');
  var sizeGroup = document.getElementById('reserve-size');
  var consentInput = document.getElementById('reserve-consent');
  var button = form.querySelector('button[type="submit"]');
  var sizeInputs = form.querySelectorAll('input[type="radio"]');

  /* The address comes from the form tag. It is ready only once the
     placeholder has been replaced with the number of the MailerLite form. */
  var endpoint = form.getAttribute('action') || '';
  var connected = /^https:\/\/assets\.mailerlite\.com\/jsonp\/\d+\/forms\/\d+\/subscribe$/.test(endpoint);

  /* The same test MailerLite's own form script uses for an email address. */
  var EMAIL_PATTERN = /^([a-zA-Z0-9_.+-])+@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]){2,40}$/;

  /* MailerLite answers by calling a function with this name. */
  var REPLY_FUNCTION = 'mlWebformSubmitted';
  var REPLY_WAIT = 15000; /* milliseconds before giving up */

  var sending = false;

  /* The Hebrew messages replace the browser's own pop-up messages, which
     come in the language of the phone, not of the page. */
  form.noValidate = true;

  /* ---- Counting (Umami) ------------------------------------------------ */

  function count(eventName, size) {
    try {
      if (window.umami && typeof window.umami.track === 'function') {
        window.umami.track(eventName, { size: size });
      }
    } catch (error) {
      /* Counting must never get in the way of the form. */
    }
  }

  /* ---- Size cards ------------------------------------------------------ */

  function chooseSize(size) {
    for (var i = 0; i < sizeInputs.length; i += 1) {
      if (sizeInputs[i].value === size) {
        sizeInputs[i].checked = true;
      }
    }
  }

  var cardLinks = document.querySelectorAll('a[data-size]');
  for (var c = 0; c < cardLinks.length; c += 1) {
    cardLinks[c].addEventListener('click', function () {
      var size = this.getAttribute('data-size');
      chooseSize(size);
      count('size-card-click', size);
    });
  }

  /* ---- Checking the form ----------------------------------------------- */

  function chosenSize() {
    for (var i = 0; i < sizeInputs.length; i += 1) {
      if (sizeInputs[i].checked) {
        return sizeInputs[i].value;
      }
    }
    return '';
  }

  function clearError() {
    errorBox.hidden = true;
    errorBox.textContent = '';
    var marked = form.querySelectorAll('[aria-invalid="true"]');
    for (var i = 0; i < marked.length; i += 1) {
      marked[i].removeAttribute('aria-invalid');
      marked[i].removeAttribute('aria-describedby');
    }
    sizeGroup.classList.remove('has-error');
    sizeGroup.removeAttribute('aria-describedby');
  }

  /* kind is "missing", "email" or "failed"; fields are the inputs to mark. */
  function showError(kind, fields) {
    errorBox.textContent = errorBox.getAttribute('data-' + kind) || '';
    errorBox.hidden = false;

    var first = null;
    for (var i = 0; i < (fields || []).length; i += 1) {
      var field = fields[i];
      if (field === sizeGroup) {
        sizeGroup.classList.add('has-error');
        sizeGroup.setAttribute('aria-describedby', errorBox.id);
        first = first || sizeInputs[0];
      } else {
        field.setAttribute('aria-invalid', 'true');
        field.setAttribute('aria-describedby', errorBox.id);
        first = first || field;
      }
    }
    if (first) {
      first.focus();
    }
  }

  function check() {
    var missing = [];
    if (!nameInput.value.trim()) {
      missing.push(nameInput);
    }
    if (!emailInput.value.trim()) {
      missing.push(emailInput);
    }
    if (!chosenSize()) {
      missing.push(sizeGroup);
    }
    if (!consentInput.checked) {
      missing.push(consentInput);
    }
    if (missing.length) {
      return { kind: 'missing', fields: missing };
    }
    if (!EMAIL_PATTERN.test(emailInput.value.trim())) {
      return { kind: 'email', fields: [emailInput] };
    }
    return null;
  }

  /* ---- Sending to MailerLite ------------------------------------------- */

  function randomId() {
    function part() {
      return Math.floor((1 + Math.random()) * 65536).toString(16).substring(1);
    }
    return part() + part() + '-' + part() + '-' + part() + '-' + part() + '-' + part() + part() + part();
  }

  function setSending(on) {
    sending = on;
    form.classList.toggle('is-sending', on);
    if (on) {
      button.setAttribute('aria-disabled', 'true');
    } else {
      button.removeAttribute('aria-disabled');
    }
  }

  /* MailerLite's reply lists the fields it did not accept, either as a list
     of names or as names with messages. */
  function replyRejectsEmail(reply) {
    var fields = reply && reply.errors && reply.errors.fields;
    if (!fields) {
      return false;
    }
    var names = [];
    var key;
    if (Object.prototype.toString.call(fields) === '[object Array]') {
      names = fields;
    } else if (typeof fields === 'object') {
      for (key in fields) {
        if (Object.prototype.hasOwnProperty.call(fields, key)) {
          names.push(key);
          names.push(fields[key]);
        }
      }
    }
    for (var i = 0; i < names.length; i += 1) {
      if (names[i] === 'email') {
        return true;
      }
    }
    return false;
  }

  function showThanks(size) {
    var doubleOptIn = form.getAttribute('data-double-optin') === 'true';
    var messages = done.querySelectorAll('[data-when]');
    for (var i = 0; i < messages.length; i += 1) {
      messages[i].hidden = (messages[i].getAttribute('data-when') === 'double') !== doubleOptIn;
    }
    body.hidden = true;
    done.hidden = false;
    done.focus();
    count('reserve-submit', size);
  }

  /* The form is sent the way MailerLite's own form script sends it: as a
     request that MailerLite answers by calling REPLY_FUNCTION. */
  function send() {
    var size = chosenSize();
    var parts = [];
    var finished = false;
    var script = document.createElement('script');
    var timer;

    function add(name, value) {
      parts.push(encodeURIComponent(name) + '=' + encodeURIComponent(value));
    }

    function finish(reply) {
      if (finished) {
        return;
      }
      finished = true;
      window.clearTimeout(timer);
      /* A late reply must find a function to call, so leave an empty one. */
      window[REPLY_FUNCTION] = function () {};
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      setSending(false);

      if (reply && reply.success) {
        showThanks(size);
      } else if (replyRejectsEmail(reply)) {
        showError('email', [emailInput]);
      } else {
        showError('failed');
      }
    }

    add(nameInput.name, nameInput.value.trim());
    add(emailInput.name, emailInput.value.trim());
    add(sizeInputs[0].name, size);
    /* The record of the tick: the wording version and the time. */
    add(consentInput.name, consentInput.value + ' ' + new Date().toISOString());
    add('ml-submit', '1');
    add('anticsrf', 'true');
    add('ajax', '1');
    add('guid', randomId());
    add('callback', REPLY_FUNCTION);
    add('_', String(new Date().getTime()));

    setSending(true);
    window[REPLY_FUNCTION] = function (reply) {
      finish(reply || {});
    };
    script.onerror = function () {
      finish(null);
    };
    timer = window.setTimeout(function () {
      finish(null);
    }, REPLY_WAIT);
    script.src = endpoint + '?' + parts.join('&');
    document.head.appendChild(script);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (sending) {
      return;
    }
    clearError();

    var problem = check();
    if (problem) {
      showError(problem.kind, problem.fields);
      return;
    }
    if (!connected) {
      if (window.console && window.console.warn) {
        window.console.warn('The reservation form is not connected to MailerLite yet: put the form number in the action of the form tag.');
      }
      showError('failed');
      return;
    }
    send();
  });
})();
