/* "Visit in 360°" button: loads the viewer (about 200 KB zipped) only when it is
   pressed, so the page itself stays as fast as before. tour360/visit.src.js. */
(function () {
  var loading = null;
  function load() {
    if (window.ChifstaysVisit) return Promise.resolve();
    if (loading) return loading;
    loading = new Promise(function (ok, ko) {
      var css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = 'assets/tour360/visit.css';
      document.head.appendChild(css);
      var js = document.createElement('script');
      js.src = 'assets/tour360/visit.js'; js.onload = ok; js.onerror = ko;
      document.head.appendChild(js);
    });
    loading.catch(function () { loading = null; });
    return loading;
  }
  document.querySelectorAll('[data-visit]').forEach(function (b) {
    b.addEventListener('mouseenter', load, { once: true });
    b.addEventListener('click', function () {
      b.disabled = true;
      load()
        .then(function () { return window.ChifstaysVisit.open(b.getAttribute('data-visit'), b); })
        .catch(function (e) { console.error(e); alert('The 360 visit could not load. Please check your connection and try again.'); })
        .then(function () { b.disabled = false; });
    });
  });
})();
