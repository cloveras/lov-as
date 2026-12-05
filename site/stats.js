// Google Analytics 4 that stores nothing on the visitor's device. The idea is mySociety's
// (github.com/mysociety/cookieless_ga4, MIT): the cookies the tag writes never reach the browser's store.
// Here they are kept in this page's memory instead, so the hits of one page view belong together, and are
// gone when the page is closed. A visitor is not recognised from one page view to the next, and "users"
// in the reports means page views.
(() => {
  const ID = "G-NF20ZTNH5B"; // the measurement ID of the web stream for løv.net, in the Analytics account Løv AS
  const real = Object.getOwnPropertyDescriptor(Document.prototype, "cookie"), kept = new Map();
  Object.defineProperty(document, "cookie", {
    get() { return [real.get.call(document), ...kept.values()].filter(c => c.trim()).join("; "); },
    // ponytail: a _ga cookie the tag sets stays until the page closes, whatever expiry it asks for
    set(v) { const pair = v.split(";")[0].trim(); if (pair.startsWith("_ga")) kept.set(pair.split("=")[0], pair); else real.set.call(document, v); },
  });
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); }; // the tag reads the arguments object itself, so no rest parameter
  gtag("js", new Date());
  gtag("config", ID);
  document.head.appendChild(Object.assign(document.createElement("script"), { async: true, src: "https://www.googletagmanager.com/gtag/js?id=" + ID }));
})();
