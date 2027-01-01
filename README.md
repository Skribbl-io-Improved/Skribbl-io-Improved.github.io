# Skribbl.io Improved Website

The project website provides a direct download of the latest [Skribbl.io Improved](https://github.com/Skribbl-io-Improved/Skribbl.io-Improved) browser extension release.

## Features

- Retrieves the latest release information from the GitHub Releases API.
- Shows the release version, publication date, and release notes.
- Offers the `.crx` and `.zip` assets attached to the latest release.
- Shows the matching installation steps when a CRX or ZIP download is selected.
- Lists published releases and their CRX/ZIP downloads on the `/Versions` page.
- Links to GitHub Releases if the release service or its assets are unavailable.
- Runs as a static site; no server or build step is needed.

## Download and install

Open the [website](https://skribbl-io-improved.github.io/) and choose **Download CRX** or **Download ZIP**. Choose **Older versions** to browse all published releases on the `/Versions` page.

- **CRX:** Open `chrome://extensions` in Chrome and drag the downloaded `.crx` file onto the page. If Chrome blocks manual installation, use the ZIP method.
- **ZIP:** Extract the downloaded archive, open `chrome://extensions`, enable **Developer mode**, and select **Load unpacked**. Choose the extracted extension folder.

## Run locally

Open `index.html` in a browser, or `Versions/index.html` for the release archive. The browser needs internet access to request releases from GitHub.

## Publish

This site is plain HTML, CSS, and JavaScript. Publish the repository root with GitHub Pages; no dependency installation or build command is required. The download links update automatically when a new release is published in the extension repository.
