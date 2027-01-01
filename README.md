# Codwinch website

A static site with no build step. Everything that gets published is in `site/`.

- **`site/index.html`** is the coming soon page, shown at the main address.
- **`site/preview/index.html`** is the full website, shown at `/preview/`. Search engines are asked not to list it.
- **To launch:** replace `site/index.html` with the full website, remove `../` from its file paths and delete its `robots` line.

- **Preview:** `python3 -m http.server -d site 8000`, then open http://localhost:8000
- **Contact address:** set by `data-email` on the contact form in `site/preview/index.html`, and in the two email links in `site/index.html`. The form opens the visitor's own email app.
- **Colours:** the whole site follows `--hue` and `--soft` at the top of `site/style.css`.
- **Temporary colour picker:** for development only. To remove it, put the chosen values in `style.css`, then delete `site/theme-picker.js` and its `<script>` line in `site/preview/index.html`. The coming soon page doesn't load it.
- **Deploy:** every push to `main` or `master` runs `.github/workflows/pages.yml`. Before the first run, set **Settings → Pages → Source** to **GitHub Actions**.
- **Fonts:** Archivo for headlines and labels, Onest for reading text. Both are self-hosted under the SIL Open Font License (`site/fonts/LICENSE.txt`).
- **Sizes:** text sizes, corner radii and section spacing are set once, under "One scale for the whole site" at the top of `site/style.css`.
- **AI section:** the line of text for each button is in `site/script.js`, and the bead shapes are in `site/model.js`.
