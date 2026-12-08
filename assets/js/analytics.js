/* Hafiza Online Academy — analytics (Google Analytics 4 + click tracking).
 *
 * ============================================================
 *  PASTE YOUR IDS HERE — this is the ONLY place you edit.
 * ============================================================
 *  1) GA_MEASUREMENT_ID: from Google Analytics
 *     Admin -> Data streams -> your Web stream -> Measurement ID
 *     It looks like: G-XXXXXXXXXX
 *  Leave it empty ("") and no tracking loads at all.
 * ============================================================
 */
(function () {
  "use strict";

  var GA_MEASUREMENT_ID = ""; /* <-- PASTE G-XXXXXXXXXX HERE */

  /* Nothing loads until a real GA4 Measurement ID is pasted above. */
  if (!/^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID)) { return; }

  /* Google tag (gtag.js) */
  var script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=" +
    encodeURIComponent(GA_MEASUREMENT_ID);
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", GA_MEASUREMENT_ID);

  function send(name, params) {
    params = params || {};
    params.page_path = window.location.pathname;
    gtag("event", name, params);
  }

  function cleanText(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 100);
  }

  /* Important clicks: trial, fees, courses, contact, email, outbound.
     Only the link text and destination path are sent — never form values. */
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest("a[href]") : null;
    if (!link) { return; }
    var href = link.getAttribute("href") || "";
    var text = cleanText(link);

    if (href.indexOf("mailto:") === 0) {
      send("email_click", { link_text: text });
      return;
    }
    if (href.indexOf("tel:") === 0) {
      send("phone_click", { link_text: text });
      return;
    }
    if (/wa\.me|whatsapp/i.test(href)) {
      send("whatsapp_click", { link_text: text });
      return;
    }

    var path = href;
    try { path = new URL(href, window.location.href).pathname; } catch (err) { /* keep raw */ }

    var name = null;
    if (/\/trial\.html$/.test(path)) { name = "trial_click"; }
    else if (/\/fees\.html$/.test(path)) { name = "fees_click"; }
    else if (/\/courses\//.test(path)) { name = "course_click"; }
    else if (/\/contact\.html$/.test(path)) { name = "contact_click"; }
    else if (/^https?:\/\//i.test(href) &&
             href.indexOf(window.location.origin) !== 0) { name = "outbound_click"; }

    if (name) {
      send(name, { link_text: text, link_url: path });
    }
  });

  /* Trial / contact form submits (the forms open the visitor's mail app).
     Event only — no names, emails or messages are sent to Analytics. */
  document.addEventListener("submit", function (e) {
    if (e.target.id === "trial-form") { send("trial_form_submit", {}); }
    if (e.target.id === "contact-form") { send("contact_form_submit", {}); }
  });

  /* English / Urdu toggle */
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest(".lang-toggle")) {
      send("language_toggle", {});
    }
  });
})();
