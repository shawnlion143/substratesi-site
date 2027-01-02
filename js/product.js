/* Working product name. Change PRODUCT_NAME here to rename this service across the site. */
(function () {
  var PRODUCT_NAME = "Aeris Sync";
  window.SUBSTRATE_PRODUCT_NAME = PRODUCT_NAME;

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  }

  function apply() {
    var nodes = document.querySelectorAll("[data-product-name]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = PRODUCT_NAME;
    }

    var mailtos = document.querySelectorAll("[data-product-mailto]");
    for (var j = 0; j < mailtos.length; j++) {
      var topic = mailtos[j].getAttribute("data-product-mailto") || "setup";
      var address =
        document.body && document.body.hasAttribute("data-product-page")
          ? "saslam@bigideasoft.com"
          : "shawn@substratesi.ai";
      mailtos[j].setAttribute(
        "href",
        "mailto:" + address + "?subject=" + encodeURIComponent(PRODUCT_NAME + " " + topic)
      );
    }

    if (!document.body || !document.body.hasAttribute("data-product-page")) return;

    var title = PRODUCT_NAME + " — a service from Big Idea Software";
    var description =
      PRODUCT_NAME +
      ", a service from Big Idea Software, keeps a remote or second computer — a laptop or desktop — in sync with an Open Dental office or cloud server for practices that use the EASy Anesthesia plugin. Setup is $1,500 per practice; monthly service is $129 for the office server plus one remote computer. Technology by Substrate SI.";
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", apply);
  } else {
    apply();
  }
})();
