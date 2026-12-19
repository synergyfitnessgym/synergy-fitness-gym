(function () {
  "use strict";

  var form = document.querySelector("form[data-endpoint]");
  if (!form) { return; }

  var button = form.querySelector("button[type=submit]");
  var status = form.querySelector(".form__status");
  var label = button ? button.textContent : "";

  var PHONE = "(046) 423 2855";
  var EMAIL = "SynergyFitnessGym.admin@gmail.com";

  function show(kind, text) {
    if (!status) { return; }
    status.className = "form__status form__status--" + kind;
    status.textContent = text;
    status.hidden = false;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var endpoint = form.getAttribute("data-endpoint");
    if (!endpoint || endpoint.indexOf("script.google.com") === -1) {
      show("error", "Sorry, the form is not available right now. Please call " + PHONE + " or email " + EMAIL + ".");
      return;
    }

    var trap = form.querySelector("[name=website]");
    if (trap && trap.value) { return; }

    if (button) { button.disabled = true; button.textContent = "Sending..."; }
    if (status) { status.hidden = true; }

    var body = new URLSearchParams(new FormData(form));
    function finish(kind, text) {
      if (kind === "success") { form.reset(); }
      show(kind, text);
      if (button) { button.disabled = false; button.textContent = label; }
    }

    var sentText = "Thank you! Your inquiry has been sent. We will get back to you soon.";
    var failText = "Sorry, your inquiry could not be sent. Please try again, or call " + PHONE + " or email " + EMAIL + ".";

    fetch(endpoint, { method: "POST", body: body })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.ok) { return finish("success", sentText); }
        if (data && data.error === "duplicate") {
          var what = data.field === "phone" ? "phone number" : "email";
          return finish("error", "This " + what + " has already sent an inquiry. We will contact you soon, or call " + PHONE + ".");
        }
        finish("error", failText);
      })
      .catch(function () {

        fetch(endpoint, { method: "POST", mode: "no-cors", body: body })
          .then(function () { finish("success", sentText); })
          .catch(function () { finish("error", failText); });
      });
  });
})();
