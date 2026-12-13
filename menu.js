"use strict";

// Az eredeti navigáció működése a helyi HTML-fájlokban.
const desktop = document.querySelector("#menu-fomenu");
const mobile = document.querySelector("#menu-fomenu-mobile");
const drawer = document.querySelector(".left-off-canvas-menu");
const menuButton = document.querySelector(".left-off-canvas-toggle");
const closeButton = document.querySelector("#exit-off-canvas");
const archive = document.querySelector("#almenu .dropdown-toggle");

function setOpen(control, open) {
  control?.setAttribute("aria-expanded", String(open));
}

function isOpen(control) {
  return control.getAttribute("aria-expanded") === "true";
}

// A régi sablonban néhány gomb div vagy span elem.
function button(element, label, action) {
  element.setAttribute("role", "button");
  element.tabIndex = 0;
  element.setAttribute("aria-label", label);
  element.addEventListener("click", action);
  element.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      element.click();
    }
  });
}

function closeMenus(root) {
  for (const link of root.querySelectorAll('a[aria-expanded="true"]')) {
    setOpen(link, false);
  }
}

function openMenu(link) {
  closeMenus(link.parentElement.parentElement);
  setOpen(link, true);
}

// Egérrel, érintéssel és billentyűzettel is használható almenük.
for (const link of document.querySelectorAll(".sm .menu-item-has-children > a")) {
  const item = link.parentElement;
  setOpen(link, false);

  if (desktop.contains(link)) {
    item.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") openMenu(link);
    });

    item.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse") closeMenus(item);
    });
  }

  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (isOpen(link) && link.getAttribute("href") !== "#") return;
    event.preventDefault();
    if (isOpen(link)) closeMenus(item);
    else openMenu(link);
  });

  link.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === " ") {
      event.preventDefault();
      openMenu(link);
      item.querySelector(".sub-menu a").focus();
    }
  });
}

desktop.addEventListener("focusout", event => {
  if (!desktop.contains(event.relatedTarget)) closeMenus(desktop);
});

// Mobilmenü és az oldal saját navigációja.
function showDrawer(open) {
  document.querySelector("#main").classList.toggle("move-right", open);
  drawer.inert = !open;
  setOpen(menuButton, open);
  if (open) closeButton.focus({ preventScroll: true });
  else {
    closeMenus(mobile);
    menuButton.focus({ preventScroll: true });
  }
}

drawer.inert = true;
setOpen(menuButton, false);
menuButton.addEventListener("click", event => {
  event.preventDefault();
  showDrawer(true);
});
button(closeButton, "Főmenü bezárása", () => showDrawer(false));
window.matchMedia("(min-width: 64.0625em)").addEventListener("change", event => {
  if (event.matches && isOpen(menuButton)) showDrawer(false);
});
if (archive) button(archive, "Navigáció", () => setOpen(archive, !isOpen(archive)));

// A keresőmező a helyi lapszámok és aloldalak között keres.
for (const form of document.querySelectorAll(".searchform")) {
  const toggle = form.previousElementSibling;
  setOpen(toggle, false);
  toggle.setAttribute("aria-controls", form.id);
  button(toggle, "Keresés", () => {
    const open = form.classList.toggle("nyitva");
    setOpen(toggle, open);
    if (open) form.querySelector("input").focus();
  });
}

// A Műfajok oldalon egy gombhoz több bekezdés és lista is tartozhat.
for (const more of document.querySelectorAll(".btn-more")) {
  const section = more.closest(".slide-down-container");
  const parts = section
    ? section.querySelectorAll(".slide-down-content")
    : [more.closest("p")?.nextElementSibling].filter(Boolean);

  setOpen(more, false);
  button(more, "Bővebben", () => {
    const open = !isOpen(more);
    setOpen(more, open);
    for (const part of parts) part.classList.toggle("nyitva", open);
  });
}

document.addEventListener("click", event => {
  if (!desktop.contains(event.target)) closeMenus(desktop);
  if (!event.target.closest("#almenu")) setOpen(archive, false);
  for (const form of document.querySelectorAll(".searchform.nyitva")) {
    if (!form.parentElement.contains(event.target)) form.previousElementSibling.click();
  }
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const search = document.querySelector(".searchform.nyitva");
  if (search) {
    search.previousElementSibling.click();
    search.previousElementSibling.focus();
    return;
  }
  const parentLink = event.target.closest(".sub-menu")?.previousElementSibling;
  if (parentLink) parentLink.closest(".sm > li").querySelector("a").focus();
  closeMenus(desktop);
  setOpen(archive, false);
  if (isOpen(menuButton)) showDrawer(false);
});

// Közvetlenül megnyitott fájlnál a visszalépéshez az eredeti szülőoldal szolgál.
document.querySelector(".back")?.addEventListener("click", event => {
  if (history.length > 1 && !event.ctrlKey && !event.metaKey) {
    event.preventDefault();
    history.back();
  }
});
