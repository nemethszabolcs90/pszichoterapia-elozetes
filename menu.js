"use strict";

// A GitHub Pages előnézetben korábban az index.html egy konferenciaoldal volt.
// A helyi HTML-ek és az eredeti WordPress- vagy külső címek változatlanok maradnak.
if (location.hostname.endsWith(".github.io")) {
  const kiadás = new URL(document.currentScript.src).searchParams.get("v");
  for (const link of document.querySelectorAll('a[href*=".html"]')) {
    if (!kiadás || link.origin !== location.origin || link.search) continue;
    if (link.pathname.endsWith(".html")) link.search = "?v=" + kiadás;
  }
}

// Ugyanaz a menü működik érintéssel, billentyűzettel és egérrel.
const fejléc = document.querySelector(".mp-fejlec");
const menü = fejléc.querySelector(".mp-menu");
const mobilGomb = menü.querySelector(".mp-mobil");
const csoportok = [...menü.querySelectorAll(".mp-csoport")];
const mobil = matchMedia("(max-width: 900px)");
document.documentElement.classList.add("mp-js");

function bezár(kivétel) {
  for (const elem of csoportok) {
    if (elem === kivétel) continue;
    elem.open = false;
    for (const belső of elem.querySelectorAll("details")) belső.open = false;
  }
}

function mobilMenü(látszik) {
  mobilGomb.setAttribute("aria-expanded", String(látszik));
  if (!látszik) bezár();
}

mobilGomb.addEventListener("click", () => mobilMenü(mobilGomb.getAttribute("aria-expanded") !== "true"));
mobil.addEventListener("change", () => mobilMenü(false));

for (const csoport of csoportok) {
  let időzítő;
  let rámutatás = false;
  const cím = csoport.querySelector("summary");

  csoport.addEventListener("pointerenter", esemény => {
    if (mobil.matches || esemény.pointerType !== "mouse" || csoport.open) return;
    időzítő = setTimeout(() => {
      bezár(csoport);
      csoport.open = true;
      rámutatás = true;
    }, 140);
  });
  csoport.addEventListener("pointerleave", esemény => {
    clearTimeout(időzítő);
    if (!mobil.matches && esemény.pointerType === "mouse" && rámutatás) {
      csoport.open = false;
      rámutatás = false;
    }
  });
  cím.addEventListener("click", esemény => {
    clearTimeout(időzítő);
    bezár(csoport);
    // A már látható menüt az első kattintás rögzíti.
    if (rámutatás && csoport.open && esemény.detail > 0) esemény.preventDefault();
    rámutatás = false;
  });
  cím.addEventListener("keydown", esemény => {
    if (esemény.key !== "ArrowDown") return;
    esemény.preventDefault();
    bezár(csoport);
    csoport.open = true;
    csoport.querySelector(".mp-lista").querySelector("a, summary").focus();
  });
}

for (const link of menü.querySelectorAll("a")) {
  if (link.pathname === location.pathname) link.setAttribute("aria-current", "page");
}
document.addEventListener("click", esemény => {
  if (!menü.contains(esemény.target)) mobilMenü(false);
});
menü.addEventListener("focusout", esemény => {
  if (esemény.relatedTarget && !menü.contains(esemény.relatedTarget)) mobilMenü(false);
});
document.addEventListener("keydown", esemény => {
  if (esemény.key !== "Escape") return;
  const nyitott = esemény.target.closest(".mp-menu details[open]") || menü.querySelector("details[open]");
  if (nyitott) {
    nyitott.open = false;
    nyitott.querySelector("summary").focus();
  } else if (mobilGomb.getAttribute("aria-expanded") === "true") {
    mobilMenü(false);
    mobilGomb.focus();
  }
});

// A címlapi könyvjelző csak a böngészőben tárolja az olvasó választását.
const jelző = document.querySelector(".mp-konyvjelzo");
if (jelző) {
  const név = "pszichoterapia.2026.4.ars-poetica";
  const állapot = document.querySelector(".mp-jelzes");
  let törlés;
  function frissít(mentve) {
    jelző.setAttribute("aria-pressed", String(mentve));
    jelző.title = mentve ? "Könyvjelző eltávolítása" : "Interjú mentése";
    jelző.setAttribute("aria-label", jelző.title);
  }
  try { frissít(localStorage.getItem(név) === "1"); } catch { frissít(false); }
  jelző.addEventListener("click", () => {
    const mentve = jelző.getAttribute("aria-pressed") !== "true";
    frissít(mentve);
    állapot.textContent = mentve ? "Interjú megjelölve" : "Könyvjelző eltávolítva";
    try {
      if (mentve) localStorage.setItem(név, "1");
      else localStorage.removeItem(név);
    } catch { if (mentve) állapot.textContent = "Megjelölve erre a megnyitásra"; }
    clearTimeout(törlés);
    törlés = setTimeout(() => { állapot.textContent = ""; }, 2400);
  });
}

// A helyben megőrzött aloldalak oldalsó navigációja és lenyíló szövegei.
function kapcsoló(elem, cím, váltás) {
  if (!elem) return;
  elem.setAttribute("role", "button");
  elem.tabIndex = 0;
  elem.setAttribute("aria-label", cím);
  elem.setAttribute("aria-expanded", "false");
  elem.addEventListener("click", () => {
    const nyitva = elem.getAttribute("aria-expanded") !== "true";
    elem.setAttribute("aria-expanded", String(nyitva));
    váltás?.(nyitva);
  });
  elem.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      elem.click();
    }
  });
}
const tartalomMenü = document.querySelector("#almenu .dropdown-toggle");
kapcsoló(tartalomMenü, "Navigáció");
document.addEventListener("click", e => {
  if (!e.target.closest("#almenu")) tartalomMenü?.setAttribute("aria-expanded", "false");
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") tartalomMenü?.setAttribute("aria-expanded", "false");
});
for (const gomb of document.querySelectorAll(".btn-more")) {
  const csoport = gomb.closest(".slide-down-container");
  const részek = csoport ? csoport.querySelectorAll(".slide-down-content")
    : [gomb.closest("p")?.nextElementSibling].filter(Boolean);
  kapcsoló(gomb, "Bővebben", nyitva => {
    for (const rész of részek) rész.classList.toggle("nyitva", nyitva);
  });
}
document.querySelector(".back")?.addEventListener("click", e => {
  if (history.length > 1 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault();
    history.back();
  }
});
