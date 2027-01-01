/* Hafiza Online Academy — show fees in the visitor's local currency.
   Base prices are USD ($15/$25/$35/$45). Country is auto-detected,
   converted at a daily exchange rate, rounded to a clean local figure.
   Fees are billed in USD; a note on pricing pages says so. */
(function () {
  "use strict";
  var PRICES = { "15": 15, "25": 25, "35": 35, "45": 45 };
  var CACHE_KEY = "hoa-currency-v1";
  var DAY = 24 * 60 * 60 * 1000;

  var EURO = "AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK AD MC SM VA ME XK".split(" ");
  var COUNTRY_CURRENCY = {
    US: "USD", GB: "GBP", CA: "CAD", AU: "AUD", NZ: "NZD", PK: "PKR", IN: "INR",
    BD: "BDT", LK: "LKR", NP: "NPR", AE: "AED", SA: "SAR", QA: "QAR", KW: "KWD",
    OM: "OMR", BH: "BHD", EG: "EGP", MA: "MAD", DZ: "DZD", TN: "TND", NG: "NGN",
    KE: "KES", ZA: "ZAR", GH: "GHS", TR: "TRY", ID: "IDR", MY: "MYR", SG: "SGD",
    PH: "PHP", TH: "THB", VN: "VND", CN: "CNY", HK: "HKD", TW: "TWD", JP: "JPY",
    KR: "KRW", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", CZ: "CZK",
    HU: "HUF", RO: "RON", BG: "BGN", RS: "RSD", UA: "UAH", RU: "RUB", BY: "BYN",
    BR: "BRL", MX: "MXN", AR: "ARS", CL: "CLP", CO: "COP", PE: "PEN", IQ: "IQD",
    IR: "IRR", AF: "AFN", MM: "MMK", KH: "KHR", LA: "LAK", MN: "MNT", KZ: "KZT",
    UZ: "UZS", KG: "KGS", TJ: "TJS", TM: "TMT", AZ: "AZN", GE: "GEL", AM: "AMD",
    IL: "ILS", JO: "JOD", LB: "LBP", SY: "SYP", YE: "YER", SD: "SDG", ET: "ETB",
    TZ: "TZS", UG: "UGX", AO: "AOA", MZ: "MZN", ZM: "ZMW", ZW: "ZWG", MU: "MUR",
    FJ: "FJD", PG: "PGK", JM: "JMD", TT: "TTD", DO: "DOP", GT: "GTQ", CR: "CRC",
    PA: "PAB", UY: "UYU", PY: "PYG", BO: "BOB", IS: "ISK", AL: "ALL", MK: "MKD",
    BA: "BAM", MD: "MDL", BT: "BTN", MV: "MVR", BN: "BND", MO: "MOP"
  };
  EURO.forEach(function (c) { COUNTRY_CURRENCY[c] = "EUR"; });

  function niceRound(v) {
    if (v >= 10000) return Math.round(v / 500) * 500;
    if (v >= 1000) return Math.round(v / 100) * 100;
    if (v >= 200) return Math.round(v / 10) * 10;
    return Math.round(v);
  }

  function format(amount, currency) {
    try {
      return new Intl.NumberFormat("en", {
        style: "currency", currency: currency,
        currencyDisplay: "symbol", maximumFractionDigits: 0
      }).format(amount);
    } catch (e) {
      return currency + " " + amount;
    }
  }

  function convertText(text, currency, rate) {
    return text.replace(/\$(15|25|35|45)\b/g, function (m, p) {
      return format(niceRound(PRICES[p] * rate), currency);
    });
  }

  function apply(currency, rate) {
    if (!currency || currency === "USD" || !rate || rate === 1) return;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var tag = node.parentNode && node.parentNode.nodeName;
        if (tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
        return /\$(15|25|35|45)\b/.test(node.nodeValue)
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      node.nodeValue = convertText(node.nodeValue, currency, rate);
    });
    // Keep EN/UR toggle text localised too.
    document.querySelectorAll("[data-en],[data-ur]").forEach(function (el) {
      ["data-en", "data-ur"].forEach(function (attr) {
        var v = el.getAttribute(attr);
        if (v && /\$(15|25|35|45)\b/.test(v)) {
          el.setAttribute(attr, convertText(v, currency, rate));
        }
      });
    });
    document.querySelectorAll(".local-currency-note").forEach(function (el) {
      el.textContent = "Prices shown in " + currency +
        " (approximate conversion). Fees are billed in USD.";
      el.hidden = false;
    });
  }

  function fetchJSON(url) {
    return fetch(url, { credentials: "omit" }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  }

  function detectCurrency() {
    var params = new URLSearchParams(location.search);
    var forced = (params.get("cur") || "").toUpperCase();
    if (/^[A-Z]{3}$/.test(forced)) return Promise.resolve(forced);
    var forcedCountry = (params.get("country") || "").toUpperCase();
    if (COUNTRY_CURRENCY[forcedCountry]) {
      return Promise.resolve(COUNTRY_CURRENCY[forcedCountry]);
    }
    return fetchJSON("https://ipapi.co/json/")
      .then(function (d) {
        if (d && d.currency) return d.currency;
        throw new Error("no currency");
      })
      .catch(function () {
        return fetchJSON("https://get.geojs.io/v1/ip/country.json")
          .then(function (d) {
            var cur = d && COUNTRY_CURRENCY[d.country];
            if (cur) return cur;
            throw new Error("unknown country");
          });
      })
      .catch(function () {
        var region = (navigator.language || "").split("-")[1];
        return COUNTRY_CURRENCY[(region || "").toUpperCase()] || "USD";
      });
  }

  function run() {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
    var forced = /[?&](cur|country)=/.test(location.search);
    if (!forced && cached && Date.now() - cached.at < DAY) {
      apply(cached.currency, cached.rate);
      return;
    }
    detectCurrency().then(function (currency) {
      if (!currency || currency === "USD") {
        if (forced) { try { localStorage.removeItem(CACHE_KEY); } catch (e) {} }
        return;
      }
      return fetchJSON("https://open.er-api.com/v6/latest/USD").then(function (d) {
        var rate = d && d.rates && d.rates[currency];
        if (!rate) return;
        apply(currency, rate);
        if (forced) return; /* test override: never cache */
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({
            currency: currency, rate: rate, at: Date.now()
          }));
        } catch (e) {}
      });
    }).catch(function () { /* keep USD prices */ });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
