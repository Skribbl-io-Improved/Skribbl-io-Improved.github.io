const installInstructions = {
  crx: {
    title: "Install the CRX",
    steps: [
      "When the download finishes, open chrome://extensions in Chrome.",
      "Drag the downloaded .crx file onto the Extensions page and confirm the installation.",
      "If Chrome blocks the install, download the ZIP and use its installation steps instead.",
    ],
  },
  zip: {
    title: "Install the ZIP",
    steps: [
      "When the download finishes, extract the ZIP file.",
      "Open chrome://extensions in Chrome and turn on Developer mode.",
      "Click Load unpacked and select the extracted extension folder.",
    ],
  },
};

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const downloadLink = event.target.closest("a[data-install-method]");
  if (!downloadLink) return;

  const instructions = installInstructions[downloadLink.dataset.installMethod];
  if (!instructions) return;

  const installHelp = document.querySelector("#install-help");
  const installTitle = document.querySelector("#install-title");
  const installSteps = document.querySelector("#install-steps");
  if (!installHelp || !installTitle || !installSteps) return;

  installTitle.textContent = instructions.title;
  installSteps.replaceChildren(
    ...instructions.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }),
  );
  installHelp.hidden = false;
  installHelp.classList.remove("is-visible");
  requestAnimationFrame(() => installHelp.classList.add("is-visible"));
});
