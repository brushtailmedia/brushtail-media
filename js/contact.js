/* The contact form's sending.

   Without this file the form still sends: the browser posts it to Formspree and the visitor
   lands on Formspree's own page. With it the visitor stays here. The message goes to the same
   Formspree address in the background; the form and its outline give way to "Your message was
   sent." where the form was, and after 15 seconds the blank form is back, to send another if
   they wish.

   The words a visitor reads are all in index.html, not here. The fades are in css/style.css,
   which acts on the form's data-state="sent". */
(function () {
  const form = document.querySelector(".contact");
  if (!form || !window.fetch) return;

  const sent = form.querySelector(".sent");
  const sentWords = form.querySelector("template");
  const button = form.querySelector("button");
  const trouble = form.querySelector(".trouble");
  const trap = form.querySelector(".trap input");
  if (!sent || !sentWords || !button || !trouble) return;

  const SENT_FOR = 15000;       // how long "Your message was sent." stays, in milliseconds
  const FIELDS_GONE_BY = 300;   // the fields have faded from sight this long after a message goes
  const FADED_BY = 400;         // the words have faded out by this long after the form starts back
  const sendWord = button.textContent;
  let going = false;

  // Send can be pressed again.
  function ready() {
    going = false;
    button.disabled = false;
    button.textContent = sendWord;
  }

  function showSent() {
    sent.textContent = "";
    sent.appendChild(sentWords.content.cloneNode(true));
    form.dataset.state = "sent";
    setTimeout(blank, FIELDS_GONE_BY);
    setTimeout(showForm, SENT_FOR);
  }

  // What was typed is cleared as soon as the fields are out of sight. So a message that has
  // gone is not still sitting in the form: not when the form comes back, and not if the
  // visitor reloads the page meanwhile.
  function blank() {
    form.reset();
    button.textContent = sendWord;
  }

  // The blank form comes back. It is cleared once more first, in case a browser or a password
  // keeper has filled a field in while it was out of sight.
  function showForm() {
    blank();
    ready();
    delete form.dataset.state;
    setTimeout(function () {
      if (form.dataset.state !== "sent") sent.textContent = "";
    }, FADED_BY);
  }

  function notSent() {
    trouble.textContent = trouble.dataset.words;
    ready();
  }

  form.addEventListener("submit", function (event) {
    // The browser has already checked the fields are filled in and the address is one.
    event.preventDefault();
    if (going) return;   // a second press while the first is going
    going = true;
    trouble.textContent = "";

    // A robot has filled the trap. Nothing is sent, and it is shown what a sender sees, as
    // Formspree would show it too.
    if (trap && trap.value) {
      showSent();
      return;
    }

    const message = new FormData(form);
    button.disabled = true;
    button.textContent = button.dataset.sending;

    // "Accept" asks Formspree for a short answer in place of its page.
    fetch(form.action, { method: "POST", body: message, headers: { Accept: "application/json" } })
      .then(function (answer) {
        if (answer.ok) showSent();
        else notSent();
      }, notSent);
  });
})();
