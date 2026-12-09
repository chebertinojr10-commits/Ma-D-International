/* Berchiche Import International - Helpful 404 search */
(function () {
  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("not-found-search");
    if (!form) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const query = document.getElementById("not-found-query").value.trim();
      window.location.href = query
        ? "shop.html?q=" + encodeURIComponent(query)
        : "shop.html";
    });
  });
})();
