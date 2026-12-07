(function () {
  "use strict";

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var body = document.body;

  function closeNav() {
    if (!nav || !burger) return;
    nav.classList.remove("is-open");
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
    body.classList.remove("menu-open");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
      body.classList.toggle("menu-open", open);
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeNav();
    });

    window.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    revealItems.forEach(function (item) { observer.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("is-in"); });
  }

  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var projectsEmpty = document.getElementById("projectsEmpty");
  var projectGrid = document.getElementById("projectGrid");

  function filterProjects(filter) {
    var shown = 0;
    projectCards.forEach(function (card) {
      var match = filter === "all" || card.getAttribute("data-type") === filter;
      card.classList.toggle("is-hidden", !match);
      if (match) shown += 1;
    });
    if (projectsEmpty) projectsEmpty.hidden = shown !== 0;
    if (projectGrid) projectGrid.setAttribute("aria-live", "polite");
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterButtons.forEach(function (other) {
        other.classList.remove("is-active");
        other.setAttribute("aria-pressed", "false");
      });
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
      filterProjects(button.getAttribute("data-filter") || "all");
    });
  });

  var range = document.getElementById("calcArea");
  var areaValue = document.getElementById("calcAreaValue");
  var finish = document.getElementById("calcFinish");
  var priceOutput = document.getElementById("calcPrice");
  var calcCta = document.getElementById("calcCta");
  var leadComment = document.getElementById("leadComment");
  var buildingInputs = Array.prototype.slice.call(document.querySelectorAll('input[name="building"]'));
  var extras = Array.prototype.slice.call(document.querySelectorAll('.checks input[type="checkbox"]'));
  var formatter = new Intl.NumberFormat("ru-RU");

  function selectedBuilding() {
    return document.querySelector('input[name="building"]:checked');
  }

  function updateCalc() {
    if (!range || !priceOutput || !finish) return;
    var building = selectedBuilding();
    var rate = building ? Number(building.getAttribute("data-rate")) : 38500;
    var area = Number(range.value);
    var finishRate = Number(finish.value);
    var extraTotal = extras.reduce(function (sum, input) {
      return sum + (input.checked ? Number(input.value) : 0);
    }, 0);
    var total = area * rate * finishRate + extraTotal;
    total = Math.round(total / 1000) * 1000;

    if (areaValue) areaValue.textContent = area + " м²";
    priceOutput.textContent = "от " + formatter.format(total) + " ₽";

    var min = Number(range.min);
    var max = Number(range.max);
    var percent = ((area - min) / (max - min)) * 100;
    range.style.setProperty("--fill", percent + "%");

    if (calcCta && leadComment) {
      var typeName = building ? building.parentElement.querySelector("span").textContent : "Дом";
      var finishName = finish.options[finish.selectedIndex].text;
      calcCta.setAttribute("data-summary", typeName + ", " + area + " м², " + finishName);
    }
  }

  if (range) {
    range.addEventListener("input", updateCalc);
    buildingInputs.forEach(function (input) {
      input.addEventListener("change", function () {
        var defaults = { home: 96, bath: 24, mini: 18 };
        range.value = defaults[input.value] || 96;
        updateCalc();
      });
    });
    finish.addEventListener("change", updateCalc);
    extras.forEach(function (input) { input.addEventListener("change", updateCalc); });
    updateCalc();
  }

  if (calcCta && leadComment) {
    calcCta.addEventListener("click", function () {
      var summary = calcCta.getAttribute("data-summary");
      if (summary) leadComment.value = "Подбор: " + summary;
    });
  }

  var form = document.getElementById("leadForm");
  var consent = document.getElementById("leadConsent");
  var status = document.getElementById("formStatus");

  if (form && consent) {
    consent.addEventListener("change", function () {
      consent.setCustomValidity(consent.checked ? "" : "Подтвердите согласие на обработку данных.");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      consent.setCustomValidity(consent.checked ? "" : "Подтвердите согласие на обработку данных.");
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (status) {
        status.textContent = "Спасибо. Это демо: заявка не отправлена, но на реальном сайте ушла бы менеджеру.";
      }
      form.reset();
      consent.setCustomValidity("");
      updateCalc();
    });
  }

  var cookie = document.getElementById("cookie");
  if (cookie) {
    var cookieKey = "teplokontur-demo-cookie";
    var saved = null;
    try { saved = window.localStorage.getItem(cookieKey); } catch (error) { saved = null; }
    if (!saved) {
      window.setTimeout(function () { cookie.hidden = false; }, 700);
    }
    cookie.addEventListener("click", function (event) {
      var button = event.target.closest("[data-cookie]");
      if (!button) return;
      try { window.localStorage.setItem(cookieKey, button.getAttribute("data-cookie")); } catch (error) {}
      cookie.hidden = true;
    });
  }
})();
