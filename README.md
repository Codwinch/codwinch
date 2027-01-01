# Codwinch website

A static site with no build step. Everything that gets published is in `site/`.

- **Preview:** `python3 -m http.server -d site 8000`, then open http://localhost:8000
- **Contact address:** set `data-email` on the contact form in `site/index.html`. The form stays switched off until it is filled in.
- **Colours:** the whole site follows `--hue` and `--soft` at the top of `site/style.css`.
- **Temporary colour picker:** for development only. To remove it, put the chosen values in `style.css`, then delete `site/theme-picker.js` and its `<script>` line in `site/index.html`.
- **Deploy:** every push to `main` or `master` runs `.github/workflows/pages.yml`. Before the first run, set **Settings → Pages → Source** to **GitHub Actions**.
- **Font:** Archivo, self-hosted under the SIL Open Font License (`site/fonts/LICENSE.txt`).
