const releasesEndpoint =
  "https://api.github.com/repos/Skribbl-io-Improved/Skribbl.io-Improved/releases";
const githubReleasesPage =
  "https://github.com/Skribbl-io-Improved/Skribbl.io-Improved/releases";
const releasesPerPage = 100;

const statusElement = document.querySelector("#versions-status");
const versionsList = document.querySelector("#versions-list");

async function fetchAllReleases() {
  const releases = [];
  let page = 1;

  while (true) {
    const response = await fetch(
      `${releasesEndpoint}?per_page=${releasesPerPage}&page=${page}`,
      { headers: { Accept: "application/vnd.github+json" } },
    );
    if (!response.ok) {
      throw new Error(`GitHub returned ${response.status}`);
    }

    const batch = await response.json();
    if (!Array.isArray(batch)) {
      throw new Error("The GitHub releases response is invalid");
    }

    releases.push(...batch);
    if (batch.length < releasesPerPage) return releases;
    page += 1;
  }
}

function createAssetLink(asset, label, secondary, method) {
  const link = document.createElement("a");
  link.className = `download-button${secondary ? " secondary" : ""}`;
  link.href = asset.browser_download_url;
  link.dataset.installMethod = method;
  link.textContent = label;
  return link;
}

function createReleaseCard(release, isLatest) {
  const card = document.createElement("article");
  card.className = "version-card";

  const heading = document.createElement("div");
  heading.className = "version-card-heading";

  const title = document.createElement("h2");
  title.textContent = release.name || release.tag_name;
  heading.append(title);

  if (release.name && release.name !== release.tag_name) {
    const tag = document.createElement("span");
    tag.className = "version-tag";
    tag.textContent = release.tag_name;
    heading.append(tag);
  }

  if (isLatest) {
    const badge = document.createElement("span");
    badge.className = "version-latest";
    badge.textContent = "LATEST RELEASE";
    heading.append(badge);
  }

  const published = document.createElement("p");
  published.className = "version-date";
  published.textContent = release.published_at
    ? `Published ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(release.published_at))}`
    : "Publication date unavailable";

  const actions = document.createElement("div");
  actions.className = "version-actions";

  const assets = Array.isArray(release.assets) ? release.assets : [];
  const crx = assets.find((asset) =>
    asset.name?.toLowerCase().endsWith(".crx"),
  );
  const zip = assets.find((asset) =>
    asset.name?.toLowerCase().endsWith(".zip"),
  );
  if (crx?.browser_download_url) {
    actions.append(createAssetLink(crx, "Download CRX", !zip, "crx"));
  }
  if (zip?.browser_download_url) {
    actions.append(createAssetLink(zip, "Download ZIP", Boolean(crx), "zip"));
  }

  if (release.html_url) {
    const notes = document.createElement("a");
    notes.className = "version-notes";
    notes.href = release.html_url;
    notes.target = "_blank";
    notes.rel = "noreferrer";
    notes.textContent = "Release notes ↗";
    actions.append(notes);
  }

  if (!actions.childElementCount) {
    const unavailable = document.createElement("span");
    unavailable.className = "version-unavailable";
    unavailable.textContent = "No downloadable assets are attached.";
    actions.append(unavailable);
  }

  card.append(heading, published, actions);
  return card;
}

function showFailure(error) {
  console.error("Could not load published releases:", error);
  statusElement.textContent =
    "Could not load the release archive. Check your connection and try again.";
  const link = document.createElement("a");
  link.className = "version-notes";
  link.href = githubReleasesPage;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = "Browse releases on GitHub ↗";
  statusElement.append(" ", link);
}

async function loadReleases() {
  try {
    const releases = await fetchAllReleases();
    if (releases.length === 0) {
      statusElement.textContent = "There are no published releases yet.";
      return;
    }

    const latestTag = releases.find(
      (release) => release.tag_name && !release.prerelease,
    )?.tag_name;
    const cards = releases
      .filter((release) => release.tag_name)
      .map((release) =>
        createReleaseCard(release, release.tag_name === latestTag),
      );
    versionsList.replaceChildren(...cards);
    statusElement.textContent = `${cards.length} published ${cards.length === 1 ? "version" : "versions"}`;
  } catch (error) {
    showFailure(error);
  }
}

loadReleases();
