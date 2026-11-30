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

   Without JavaScript the cards are plain links to the form, and the browser
   posts the form to the action address itself. Once the form is connected,
   the visitor then sees MailerLite's reply instead of the Hebrew thank-you.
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
  var buttonText = button.textContent;
  var sendingStatus = document.getElementById('reserve-sending');
  var sizeInputs = form.querySelectorAll('input[type="radio"]');

  /* The address comes from the form tag. It is ready only once the
     placeholder has been replaced with the MailerLite address. */
  var endpoint = form.getAttribute('action') || '';
  var connected = /^https:\/\/assets\.mailerlite\.com\/jsonp\/\d+\/forms\/\d+\/subscribe$/.test(endpoint);

  /* The same test MailerLite's own form script uses for an email address. */
  var EMAIL_PATTERN = /^([a-zA-Z0-9_.+-])+@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]){2,40}$/;

  /* MailerLite answers by calling a function with this name. */
  var REPLY_FUNCTION = 'mlWebformSubmitted';
  var REPLY_WAIT = 15000; /* milliseconds before giving up */

  var controls = [nameInput, emailInput, consentInput];
  for (var r = 0; r < sizeInputs.length; r += 1) {
    controls.push(sizeInputs[r]);
  }

  var sending = false;

  /* The Hebrew messages replace the browser's own pop-up messages, which
     come in the language of the phone, not of the page. */
  form.noValidate = true;

  /* Screen readers would otherwise call the empty size choice and the empty
     tick-box "invalid" before anything has been typed. The attribute "required"
     stays in the page for browsers without JavaScript. */
  function markValid() {
    for (var i = 0; i < controls.length; i += 1) {
      controls[i].setAttribute('aria-invalid', 'false');
    }
  }
  markValid();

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
      /* After a reservation has been sent, a card brings the form back
         (name and email kept) instead of the thank-you. */
      if (!done.hidden) {
        window[REPLY_FUNCTION] = function () {};
        done.hidden = true;
        body.hidden = false;
      }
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
    for (var i = 0; i < controls.length; i += 1) {
      controls[i].removeAttribute('aria-describedby');
    }
    markValid();
    sizeGroup.classList.remove('has-error');
    sizeGroup.removeAttribute('aria-describedby');
  }

  /* The part of the form (a field, the size choice, the tick-box) that holds
     an input. */
  function formPart(element) {
    while (element && element.parentNode !== form) {
      element = element.parentNode;
    }
    return element;
  }

  /* kind is "missing", "email" or "failed"; fields are the inputs to mark. */
  function showError(kind, fields) {
    var first = null;
    var marked = [];
    var i;
    for (i = 0; i < (fields || []).length; i += 1) {
      if (fields[i] === sizeGroup) {
        sizeGroup.classList.add('has-error');
        sizeGroup.setAttribute('aria-describedby', errorBox.id);
        for (var s = 0; s < sizeInputs.length; s += 1) {
          marked.push(sizeInputs[s]);
        }
        first = first || sizeInputs[0];
      } else {
        fields[i].setAttribute('aria-describedby', errorBox.id);
        marked.push(fields[i]);
        first = first || fields[i];
      }
    }

    /* The message goes right after the first part to fix, so it is on the
       screen when that part gets the focus, also on a small or zoomed
       screen. With nothing to fix, it goes just above the button. */
    var part = first ? formPart(first) : null;
    form.insertBefore(errorBox, part ? part.nextSibling : button);

    setMessage(errorBox.getAttribute('data-' + kind) || '');
    errorBox.hidden = false;
    for (i = 0; i < marked.length; i += 1) {
      marked[i].setAttribute('aria-invalid', 'true');
    }
    if (first) {
      first.focus();
    } else {
      button.focus();
    }
    try {
      errorBox.scrollIntoView({ block: 'nearest' });
    } catch (error) {
      /* Very old browsers: the focus has already moved next to the message. */
    }
  }

  /* Puts the message in the box. An email address in it is kept in one
     piece, and if a line cannot hold it, it breaks only after the "@". */
  function setMessage(text) {
    var found = /[^\s]+@[^\s]+/.exec(text);
    errorBox.textContent = '';
    if (!found) {
      errorBox.textContent = text;
      return;
    }
    var address = found[0];
    var split = address.indexOf('@') + 1;
    var box = document.createElement('bdi');
    box.className = 'email';
    box.setAttribute('dir', 'ltr');
    box.appendChild(document.createTextNode(address.slice(0, split)));
    box.appendChild(document.createElement('wbr'));
    box.appendChild(document.createTextNode(address.slice(split)));
    errorBox.appendChild(document.createTextNode(text.slice(0, found.index)));
    errorBox.appendChild(box);
    errorBox.appendChild(document.createTextNode(text.slice(found.index + address.length)));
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

  /* Half of an emoji left on its own (some keyboards and apps leave one)
     cannot be put in an address, so it is replaced with the sign for an
     unknown character. */
  function wellFormed(value) {
    return String(value).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\uD800-\uDFFF]/g, function (match) {
      return match.length === 2 ? match : '\uFFFD';
    });
  }

  /* While sending, the button shows the words in its data-sending
     attribute, and the same words are read out to screen-reader users. */
  function setSending(on) {
    var words = button.getAttribute('data-sending') || '';
    sending = on;
    form.classList.toggle('is-sending', on);
    if (on) {
      button.setAttribute('aria-disabled', 'true');
      if (words) {
        button.textContent = words;
      }
    } else {
      button.removeAttribute('aria-disabled');
      button.textContent = buttonText;
    }
    if (sendingStatus) {
      sendingStatus.textContent = on ? words : '';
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
      parts.push(encodeURIComponent(name) + '=' + encodeURIComponent(wellFormed(value)));
    }

    function finish(reply) {
      if (finished) {
        return;
      }
      finished = true;
      window.clearTimeout(timer);
      /* A reply can still come after the page has given up waiting. If it
         says the reservation was saved, the thank-you replaces the message. */
      window[REPLY_FUNCTION] = function (late) {
        if (late && late.success && !sending && done.hidden && chosenSize() === size) {
          clearError();
          showThanks(size);
        }
      };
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
    /* The record of the tick: the wording version and the time of sending,
       from the visitor's own device. */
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
    /* "load" comes after the reply has run. If the reply did not call
       REPLY_FUNCTION, it was not an answer the page can use. */
    script.onload = function () {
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
        window.console.warn('The reservation form is not connected to MailerLite yet: put the MailerLite address in the action of the form tag.');
      }
      showError('failed');
      return;
    }
    try {
      send();
    } catch (error) {
      setSending(false);
      showError('failed');
    }
  });
})();
