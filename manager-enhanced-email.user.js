// ==UserScript==
// @name         Manager Enhanced Email
// @namespace    https://github.com/dlin316/manager-enhanced-email
// @version      1.1.0
// @description  Add invoice Order number beside Reference and replace native Email with Enhanced Email.
// @match        https://oci-docker.tailddc3c3.ts.net/*
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/dlin316/manager-enhanced-email/main/manager-enhanced-email.user.js
// @downloadURL  https://raw.githubusercontent.com/dlin316/manager-enhanced-email/main/manager-enhanced-email.user.js
// @grant        none
// ==/UserScript==

(() => {
  "use strict";

  function moveOrderNumberField() {
    if (!location.pathname.startsWith("/sales-invoice-form")) return;

    const referenceLabel = [...document.querySelectorAll("label")]
      .find(label => label.textContent.trim() === "Reference");
    const referenceGroup = referenceLabel?.closest(".form-group");
    const row = referenceGroup?.parentElement?.parentElement;
    if (!row?.classList.contains("flex")) return;

    if (row.querySelector("[data-order-number-near-reference]")) return;

    const customFieldsets = [...document.querySelectorAll("fieldset")]
      .filter(fieldset => fieldset.querySelector("legend")?.textContent.trim() === "Custom Fields");
    const orderLabel = customFieldsets
      .flatMap(fieldset => [...fieldset.querySelectorAll(".form-group")])
      .map(group => ({ group, label: group.querySelector("label") }))
      .find(item => item.label?.textContent.trim() === "Order number")?.label;
    const orderGroup = orderLabel?.closest(".form-group");
    if (!orderGroup) return;

    const wrapper = document.createElement("div");
    wrapper.dataset.orderNumberNearReference = "";
    const input = orderGroup.querySelector("input");
    if (input) input.style.width = "120px";

    wrapper.append(orderGroup);
    referenceGroup.parentElement.after(wrapper);
  }

  function replaceEmailButton() {
    if (!location.pathname.startsWith("/sales-invoice-view")) return;

    const buttons = [...document.querySelectorAll("button")];
    if (buttons.some(button => button.hasAttribute("data-enhanced-email-proxy"))) return;

    const nativeEmail = buttons.find(button =>
      button.classList.contains("group") &&
      button.textContent.trim() === "Email"
    );
    const enhancedEmail = buttons.find(button =>
      button.textContent.trim() === "Enhanced Email"
    );

    if (!nativeEmail || !enhancedEmail) return;

    const replacement = nativeEmail.cloneNode(true);
    replacement.type = "button";
    replacement.textContent = "Email";
    replacement.title = "Open Enhanced Email";
    replacement.setAttribute("data-enhanced-email-proxy", "");
    replacement.addEventListener("click", () => enhancedEmail.click());

    nativeEmail.replaceWith(replacement);
    enhancedEmail.hidden = true;
  }

  function updatePage() {
    moveOrderNumberField();
    replaceEmailButton();
  }

  const observer = new MutationObserver(updatePage);
  observer.observe(document.documentElement, { childList: true, subtree: true });
  updatePage();
})();
