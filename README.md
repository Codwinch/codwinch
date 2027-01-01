# Codwinch website

A static site with no build step. Everything that gets published is in `site/`.

- **Preview:** `python3 -m http.server -d site 8000`, then open http://localhost:8000
- **Contact address:** set `data-email` on the contact form in `site/index.html`. The form stays switched off until it is filled in.
- **Deploy:** every push to `main` runs `.github/workflows/pages.yml`. Before the first run, set **Settings → Pages → Source** to **GitHub Actions**.
- **Font:** Archivo, self-hosted under the SIL Open Font License (`site/fonts/LICENSE.txt`).
