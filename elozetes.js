"use strict";

// A mintában a WordPress nem fogad adatokat. Az eredeti űrlapok
// mezői kipróbálhatók, a küldés csak helyi visszajelzést ad.
for (const form of document.querySelectorAll("form[data-elozetes]")) {
  const note = form.querySelector(".proba-uzenet");
  const source = document.querySelector('link[rel="canonical"]');

  if (source && note) {
    const link = document.createElement("a");
    link.href = source.href;
    link.textContent = "Eredeti oldal";
    link.rel = "noopener noreferrer";
    link.target = "_blank";
    note.append(" ", link);
  }

  for (const radio of form.querySelectorAll('input[type="radio"]')) {
    radio.addEventListener("change", () => {
      const group = radio.closest(".wpcf7-form-control, fieldset, td");
      if (!group || !radio.checked) return;
      for (const other of group.querySelectorAll('input[type="radio"]')) {
        if (other !== radio) other.checked = false;
      }
    });
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    let result = form.querySelector(".proba-valasz");
    if (!result) {
      result = document.createElement("p");
      result.className = "proba-uzenet proba-valasz";
      result.setAttribute("role", "status");
      form.append(result);
    }
    result.textContent = "Ez egy előnézet. A megadott adatokat nem küldtük el.";
    result.scrollIntoView({ block: "nearest" });
  });
}

