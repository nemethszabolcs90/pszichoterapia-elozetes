"use strict";

// A találati oldalon lévő index fájlból megnyitva is működik.
function keresheto(szoveg) {
  return szoveg.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const kifejezes = (new URLSearchParams(location.search).get("s") || "").trim();
const szavak = keresheto(kifejezes).split(/\s+/).filter(Boolean);
const talalatok = document.querySelector("#talalatok");
const osszesen = document.querySelector("#talalatok-szama");

for (const mezo of document.querySelectorAll('input[name="s"]')) {
  mezo.value = kifejezes;
}

if (!szavak.length) {
  osszesen.textContent = "Írj be egy keresőkifejezést a nagyítóra kattintva.";
} else {
  const oldalak = oldalLista.map(([cim, nev, reszlet]) => {
    const fejlec = keresheto(nev);
    const szoveg = keresheto(nev + " " + reszlet + " " + cim.replace(/[-/]/g, " "));
    const pont = szavak.filter(szo => fejlec.includes(szo)).length;
    return { cim, nev, reszlet, szoveg, pont };
  }).filter(lap => szavak.every(szo => lap.szoveg.includes(szo)))
    .sort((a, b) => b.pont - a.pont || a.nev.localeCompare(b.nev, "hu"));

  osszesen.textContent = "„" + kifejezes + "” · " + oldalak.length + " találat";
  for (const lap of oldalak) {
    const elem = document.createElement("article");
    const fejlec = document.createElement("h3");
    const link = document.createElement("a");
    const reszlet = document.createElement("p");
    link.href = lap.cim;
    link.textContent = lap.nev;
    fejlec.append(link);
    reszlet.textContent = lap.reszlet.length > 255 ? lap.reszlet.slice(0, 252) + "…" : lap.reszlet;
    elem.append(fejlec, reszlet);
    talalatok.append(elem);
  }
}

