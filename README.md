# Danjel Ramku — Portfolio

Personal portfolio of a back-end developer (C# / .NET) with a focus on application security.
Static site (HTML, CSS, JavaScript) with a content dashboard powered by **Decap CMS**.

## Structure

```
index.html            Home page (hero, about, experience, projects, skills, certifications, education, contact)
project.html          Project detail page (project.html?p=<slug>)
assets/css/style.css  Styles
assets/js/main.js     Renders all content from /content
assets/uploads/       Images and files uploaded from the dashboard
content/*.json        All content (profile, projects, experience, skills, certifications, education)
admin/                Decap CMS dashboard (/admin)
netlify.toml          Hosting settings and security headers
```

## Security

- Content is rendered with `textContent` / `createElement` only, so data from the dashboard cannot inject scripts (XSS).
- Every link and image URL is validated: `javascript:`, `data:` and other schemes are blocked.
- Strict **Content-Security-Policy** (scripts only from this site), `X-Frame-Options: DENY`, HSTS, `nosniff`, Referrer and Permissions policies.
- The dashboard logs in with **GitHub OAuth**: only users with write access to this repository can edit content. Every change is a Git commit, so the full history can be reviewed and reverted.

## Run locally

```bash
python -m http.server 8080        # then open http://localhost:8080
```

Dashboard locally (no login needed, writes to your local files):

```bash
npx decap-server                  # in a second terminal
# open http://localhost:8080/admin/
```

## Deploy (Netlify, free)

1. Push this folder to `github.com/DanjelEpoka22/portfolio` (branch `main`).
2. Netlify → **Add new site → Import an existing project → GitHub** → choose the repository. No build command, publish directory `.`
3. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**
   - Homepage URL: your Netlify URL
   - Authorization callback URL: `https://api.netlify.com/auth/done`
4. Netlify → **Project configuration → Access & security → OAuth → Install provider → GitHub**, paste the Client ID and Client Secret.
5. Set your real URL in `admin/config.yml` (`site_url`, `display_url`).
6. Open `https://<your-site>.netlify.app/admin/` and log in with GitHub.

## Adding a project

Dashboard → **Projects → All projects → Add** → fill in title, slug, category, summary, overview, key features,
tech stack, cover image, screenshots and links → **Publish**. Netlify redeploys automatically in about a minute.
