/* Hafiza Online Academy — mobile nav, EN/UR language toggle, mailto forms. */
(function () {
  "use strict";

  /* Mobile nav */
  var header = document.querySelector(".site-header");
  var navToggle = document.querySelector(".nav-toggle");
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* EN / UR language toggle.
     Any element with data-en and data-ur gets its text swapped.
     Urdu mode sets <html lang="ur" dir="rtl">. Choice is remembered. */
  var LANG_KEY = "hoa-lang";
  var toggleBtn = document.querySelector(".lang-toggle");

  function applyLang(lang) {
    var nodes = document.querySelectorAll("[data-en][data-ur]");
    nodes.forEach(function (el) {
      el.textContent = lang === "ur" ? el.getAttribute("data-ur") : el.getAttribute("data-en");
    });
    document.documentElement.lang = lang === "ur" ? "ur" : "en";
    document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";
    if (toggleBtn) {
      toggleBtn.textContent = lang === "ur" ? "English" : "اردو";
      toggleBtn.setAttribute("aria-label", lang === "ur" ? "Switch to English" : "Switch to Urdu");
    }
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage unavailable */ }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", function () {
      var current = document.documentElement.lang === "ur" ? "ur" : "en";
      applyLang(current === "ur" ? "en" : "ur");
    });
  }

  var saved = "en";
  try { saved = localStorage.getItem(LANG_KEY) || "en"; } catch (e) { /* storage unavailable */ }
  if (saved === "ur") { applyLang("ur"); }

  /* Booking/contact forms. A static site cannot send email itself, so on
     submit we prepare the message and let the visitor send it via Gmail,
     their email app, or by copying the details. */
  function mailtoSubmit(formId, to, subjectPrefix) {
    var form = document.getElementById(formId);
    if (!form) { return; }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var lines = [];
      var fields = form.querySelectorAll("input, select, textarea");
      fields.forEach(function (f) {
        if (!f.name || !f.value) { return; }
        lines.push(f.name + ": " + f.value);
      });
      var subjectText = subjectPrefix + " \u2014 Hafiza Online Academy";
      var bodyText = lines.join("\n");
      var subject = encodeURIComponent(subjectText);
      var body = encodeURIComponent(bodyText);
      var panel = form.querySelector(".send-options");
      if (!panel) {
        window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
        return;
      }
      var gmail = panel.querySelector("#send-gmail");
      var mailapp = panel.querySelector("#send-mailapp");
      var copyBtn = panel.querySelector("#copy-details");
      var copyNote = panel.querySelector("#copy-note");
      if (gmail) {
        gmail.href = "https://mail.google.com/mail/?view=cm&fs=1&to=" +
          encodeURIComponent(to) + "&su=" + subject + "&body=" + body;
      }
      if (mailapp) {
        mailapp.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
      }
      if (copyBtn) {
        copyBtn.onclick = function () {
          var text = "To: " + to + "\nSubject: " + subjectText + "\n\n" + bodyText;
          function done() { if (copyNote) { copyNote.hidden = false; } }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done, done);
          } else {
            var ta = document.createElement("textarea");
            ta.value = text; document.body.appendChild(ta);
            ta.select(); try { document.execCommand("copy"); } catch (err) {}
            document.body.removeChild(ta); done();
          }
        };
      }
      panel.hidden = false;
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  mailtoSubmit("trial-form", "hafizaonline.it@gmail.com", "Free Trial Booking");
  mailtoSubmit("contact-form", "hafizaonline.it@gmail.com", "Message");
})();
