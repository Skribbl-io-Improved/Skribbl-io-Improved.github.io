const releaseEndpoint =
  "https://api.github.com/repos/Skribbl-io-Improved/Skribbl.io-Improved/releases/latest";
const versionElement = document.querySelector("#release-version");
const releaseNotesElement = document.querySelector("#release-notes");
const downloadActions = document.querySelector("#download-actions");

function showReleaseNotes(markdown) {
  releaseNotesElement.replaceChildren();
  const lines =
    typeof markdown === "string" ? markdown.trim().split(/\r?\n/) : [];
  let currentList;

  for (const line of lines) {
    const text = line.trim();
    if (!text) {
      currentList = undefined;
      continue;
    }

    const headingMatch = text.match(/^\*\*(.+?)\*\*:?\s*$/);
    if (headingMatch) {
      currentList = undefined;
      const heading = document.createElement("p");
      const strong = document.createElement("strong");
      strong.textContent = headingMatch[1];
      heading.append(strong);
      releaseNotesElement.append(heading);
      continue;
    }

    const bulletMatch = text.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (!currentList) {
        currentList = document.createElement("ul");
        releaseNotesElement.append(currentList);
      }
      const item = document.createElement("li");
      item.textContent = bulletMatch[1].replace(/\*\*(.+?)\*\*/g, "$1");
      currentList.append(item);
      continue;
    }

    currentList = undefined;
    const paragraph = document.createElement("p");
    paragraph.textContent = text.replace(/\*\*(.+?)\*\*/g, "$1");
    releaseNotesElement.append(paragraph);
  }

  if (releaseNotesElement.childElementCount === 0) {
    releaseNotesElement.textContent = "No release notes provided.";
  }
  releaseNotesElement.hidden = false;
}

function showFailure(message) {
  versionElement.textContent = "Release unavailable";
  downloadActions.replaceChildren();
  const error = document.createElement("span");
  error.className = "download-error";
  error.textContent = message;
  downloadActions.append(error);
  addOlderVersionsLink();
}

function addOlderVersionsLink() {
  const link = document.createElement("a");
  link.className = "download-button secondary";
  link.href = "Versions/";
  link.textContent = "Older versions";
  downloadActions.append(link);
}

function addDownload(assets, extension, label, secondary = false) {
  const asset = assets.find((item) =>
    item.name.toLowerCase().endsWith(extension),
  );
  if (!asset) return false;

  const link = document.createElement("a");
  link.className = `download-button${secondary ? " secondary" : ""}`;
  link.href = asset.browser_download_url;
  link.dataset.installMethod = extension === ".crx" ? "crx" : "zip";
  link.setAttribute("download", "");

  const icon = document.createElement("span");
  icon.className = "download-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "↓";
  link.append(icon, document.createTextNode(label));
  downloadActions.append(link);
  return true;
}

async function loadLatestRelease() {
  try {
    const response = await fetch(releaseEndpoint, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);

    const release = await response.json();
    if (!release.tag_name || !Array.isArray(release.assets)) {
      throw new Error("The release response is incomplete");
    }

    versionElement.textContent = release.name || release.tag_name;
    showReleaseNotes(release.body);

    downloadActions.replaceChildren();
    const hasCrx = addDownload(release.assets, ".crx", "Download CRX");
    const hasZip = addDownload(release.assets, ".zip", "Download ZIP", hasCrx);
    if (!hasCrx && !hasZip) {
      showFailure("No installable files are attached to this release.");
      return;
    }
    addOlderVersionsLink();
  } catch (error) {
    console.error("Could not load the latest release:", error);
    showFailure(
      "Could not load the latest release. Browse older versions for other downloads.",
    );
  }
}

loadLatestRelease();
