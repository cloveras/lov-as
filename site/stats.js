// Google Analytics 4 that stores nothing on the visitor's device. The recipe is mySociety's
// (github.com/mysociety/cookieless_ga4, MIT): the tag is handed a made-up _ga cookie and the ones it tries
// to write are thrown away, and every page view gets a new random id. So a visitor is not recognised from
// one page view to the next, and "users" in the reports means page views.
(() => {
  const ID = "G-XXXXXXXXXX"; // the measurement ID of the web stream for løv.net
  if (ID.includes("X")) return; // no ID yet, no tracking
  const real = Object.getOwnPropertyDescriptor(Document.prototype, "cookie"), rnd = () => Math.floor(Math.random() * 1e9);
  Object.defineProperty(document, "cookie", {
    get() { const kept = real.get.call(document); return (kept.trim() ? kept + "; " : "") + "_ga=GA1.1." + rnd() + "." + rnd(); },
    set(v) { if (!v.trim().startsWith("_ga")) real.set.call(document, v); },
  });
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); }; // the tag reads the arguments object itself, so no rest parameter
  gtag("js", new Date());
  gtag("config", ID, { client_id: rnd() + "." + rnd(), cookie_expires: 1 });
  document.head.appendChild(Object.assign(document.createElement("script"), { async: true, src: "https://www.googletagmanager.com/gtag/js?id=" + ID }));
})();
