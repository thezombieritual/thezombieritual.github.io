(function () {
  var root = document.documentElement;
  var storedKey = "theme";

  function readTheme() {
    try {
      return localStorage.getItem(storedKey);
    } catch (e) {
      return null;
    }
  }

  function syncThemeColor(isDark) {
    var color = isDark ? "#0C0B0A" : "#F3F0EB";
    var nodes = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < nodes.length; i++) nodes[i].setAttribute("content", color);
  }

  // Transitions start only after the first frame, so a saved theme never fades in.
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add("theme-ready");
    });
  });

  var toggle = document.querySelector("[data-theme-toggle]");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var dark = root.classList.toggle("dark");
      try {
        localStorage.setItem(storedKey, dark ? "dark" : "light");
      } catch (e) {}
      syncThemeColor(dark);
    });
  }

  var scheme = window.matchMedia("(prefers-color-scheme: dark)");
  if (scheme.addEventListener) {
    scheme.addEventListener("change", function (event) {
      if (readTheme()) return;
      root.classList.toggle("dark", event.matches);
      syncThemeColor(event.matches);
    });
  }

  var word = document.getElementById("word");
  if (!word) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var items = word.querySelectorAll(".word__item");
  if (items.length < 2) return;

  var index = 0;
  var lock = false;
  var hold = 3600;
  var travel = 820;

  window.setInterval(function () {
    if (lock || document.hidden) return;
    lock = true;
    var current = items[index];
    var nextIndex = (index + 1) % items.length;
    var next = items[nextIndex];

    current.classList.remove("is-current");
    current.classList.add("is-leaving");
    current.setAttribute("aria-hidden", "true");
    next.removeAttribute("aria-hidden");
    next.classList.add("is-current");

    window.setTimeout(function () {
      current.classList.add("is-reset");
      current.classList.remove("is-leaving");
      index = nextIndex;
      lock = false;
      requestAnimationFrame(function () {
        current.classList.remove("is-reset");
      });
    }, travel);
  }, hold);
})();
