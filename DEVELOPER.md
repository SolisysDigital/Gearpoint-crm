# Gearpoint CRM Website — Developer Handover Guide

This document is the primary reference for developers maintaining **Gearpoint CRM** (marketing site + contact form). It covers technology, local setup, Git, production builds, Namecheap deployment, hidden files, and ongoing monitoring.

---

## 1. Project overview

| Item | Detail |
|------|--------|
| **Purpose** | Static marketing website (React) with a self-hosted **Contact Us** form |
| **Production host** | Namecheap Stellar shared hosting (cPanel, Apache, PHP) |
| **Document root** | `public_html/` |
| **Git remote** | `https://github.com/SolisysDigital/Gearpoint-crm` |
| **Live domain** | `https://gearpointcrm.com` (adjust if different) |

### Architecture

```mermaid
flowchart LR
  Browser[Browser] -->|GET pages| Static[dist/ React SPA]
  Browser -->|POST JSON| API["/api/contact.php"]
  API --> PHPMailer[PHPMailer]
  PHPMailer --> SMTP["gearpointcrm.com:465 SSL"]
  SMTP --> Inbox["web@gearpointcrm.com"]
  API --> reCAPTCHA[Google reCAPTCHA verify]
```

- **Frontend:** React 19 + Vite 8 → built to static files in `dist/`
- **Backend:** Single PHP endpoint `api/contact.php` (no Node/Express on server)
- **Email:** PHPMailer → authenticated SMTP (cPanel mailbox)
- **Spam protection:** Google reCAPTCHA v2 + honeypot + IP rate limit

**Not used (by design):** Formspree, EmailJS, SendGrid, Nodemailer server, separate API host.

---

## 2. Technology stack

### Frontend (`/`)

| Technology | Version (approx.) | Role |
|------------|-------------------|------|
| React | 19.x | UI |
| Vite | 8.x | Dev server, bundler |
| React Router | 7.x | Client-side routes (`/contact`, `/about`, …) |
| Framer Motion | 12.x | Animations |
| lucide-react | 1.x | Icons |
| react-google-recaptcha | 3.x | reCAPTCHA v2 widget |

### Backend (`/api`)

| Technology | Version | Role |
|------------|---------|------|
| PHP | **7.2+** supported; **8.1+ recommended** | Contact API |
| PHPMailer | 7.x (Composer) | SMTP mail |
| Composer | 2.x | PHP dependencies |

### Hosting

- Apache + `.htaccess` (SPA routing + API protection)
- cPanel file upload or FTP/SFTP
- PHP via MultiPHP Manager

---

## 3. Prerequisites (developer machine)

Install before cloning:

1. **Git**
2. **Node.js** 20 LTS or newer (includes **npm**)
3. **PHP** 8.1+ and **Composer** (for local API testing and `api/vendor/`)
   - macOS: `brew install php composer`
   - Windows: [php.net](https://www.php.net/downloads) + [getcomposer.org](https://getcomposer.org/)

Optional: VS Code / Cursor, cPanel or FTP client for deployment.

---

## 4. Get the code (Git)

```bash
git clone https://github.com/SolisysDigital/Gearpoint-crm.git
cd Gearpoint-crm   # folder name may match clone URL casing
```

Verify remote:

```bash
git remote -v
# origin  https://github.com/SolisysDigital/Gearpoint-crm.git (fetch/push)
```

**Branch:** `main` is the primary branch.

### Files never in Git (secrets / generated)

| Path | Reason |
|------|--------|
| `api/config.php` | SMTP password, reCAPTCHA **secret** |
| `api/vendor/` | Run `composer install` in `api/` |
| `node_modules/` | Run `npm install` |
| `dist/` | Run `npm run build` |
| `.env`, `.env.local` | Local overrides |
| `api/logs/*.log` | Runtime logs |

**Committed templates:** `api/config.php.example`, `.env.example`, `.env.production` (test reCAPTCHA site key only).

---

## 5. Local setup (first time)

### 5.1 Frontend dependencies

```bash
npm install
```

### 5.2 PHP dependencies

```bash
cd api
composer install
cd ..
```

This creates `api/vendor/` (PHPMailer).

### 5.3 Server config (local)

```bash
cp api/config.php.example api/config.php
```

Edit `api/config.php`:

- `smtp_password` — mailbox password for `web@gearpointcrm.com`
- `recaptcha_secret_key` — Google reCAPTCHA **secret** (v2 checkbox)

For local testing with Google’s universal test keys:

- Secret: `6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe`
- Site key: already in `.env.production` / dev fallback in `ContactPage.jsx`

### 5.4 Optional local env

```bash
cp .env.example .env.local
# Edit VITE_RECAPTCHA_SITE_KEY if not using defaults
```

---

## 6. Run locally (development)

Use **two terminals** from the repo root.

**Terminal 1 — PHP API** (serves `/api/contact.php` on port 8888):

```bash
npm run php:api
```

**Terminal 2 — Vite dev server** (proxies `/api` → 8888):

```bash
npm run dev
```

Open: `http://localhost:5173` (Vite default).

- Contact form posts to `/api/contact.php` via Vite proxy (`vite.config.js`).
- Submit a test message; check `api/logs/contact.log` if mail fails.

**Preview production build locally:**

```bash
npm run build
npm run preview
```

Note: `preview` does not run PHP; contact form needs deployed API or both terminals above.

---

## 7. Build for production

```bash
npm run build
```

Output: **`dist/`** (~2 MB)

- `index.html`, `favicon.ico`, `assets/*` (hashed JS/CSS/images)
- **`.htaccess`** — SPA routing (copied from `public/.htaccess`)
- **`htaccess-for-upload.txt`** — same rules; rename to `.htaccess` if upload tool hides dotfiles

### Build-time environment

| File | Purpose |
|------|---------|
| `.env.production` | `VITE_RECAPTCHA_SITE_KEY` baked into JS at build time |
| `.env.local` | Optional overrides (not committed) |

**Before go-live:** replace test reCAPTCHA keys with production keys from [Google reCAPTCHA Admin](https://www.google.com/recaptcha/admin) (v2 “I’m not a robot”), then rebuild.

```bash
# Example: production keys in .env.production, then:
npm run build
```

### Lint

```bash
npm run lint
```

---

## 8. Deploy to Namecheap (cPanel `public_html`)

Deployment is **manual upload** (no CI/CD in repo). Upload **two parts**: static site + PHP API.

### 8.1 Static site → `public_html/`

Upload **contents** of `dist/` (not the `dist` folder itself):

| File / folder | Required |
|---------------|----------|
| `index.html` | Yes |
| `assets/` (entire folder) | Yes |
| `favicon.ico` | Yes |
| `.htaccess` | Yes — see hidden files below |

### 8.2 PHP API → `public_html/api/`

| File / folder | Required |
|---------------|----------|
| `contact.php` | Yes |
| `ping.php` | Recommended (diagnostics; remove or protect after stable) |
| `config.php` | Yes — **create on server only**, never commit |
| `vendor/` | Yes — upload or run `composer install --no-dev` in `api/` on server |
| `.htaccess` | Yes |
| `composer.json`, `composer.lock` | Optional (needed for `composer install` on server) |
| `data/.htaccess` | Yes |
| `data/ratelimit/` | Yes — empty folder, must be **writable** |
| `logs/.htaccess` | Yes |
| `logs/` | Yes — empty folder, must be **writable** |

**Do not upload:** `config.php.example` to production (optional reference only).

### 8.3 Hidden / dotfiles (critical)

Many FTP tools and cPanel views **hide** dotfiles. You must still deploy them.

| Location | Hidden file | Visible fallback in repo |
|----------|-------------|---------------------------|
| `public_html/` | `.htaccess` | `dist/htaccess-for-upload.txt` → rename to `.htaccess` |
| `public_html/api/` | `.htaccess` | (upload from `api/.htaccess`) |
| `public_html/api/data/` | `.htaccess` | `api/data/htaccess-for-upload.txt` |
| `public_html/api/logs/` | `.htaccess` | `api/logs/htaccess-for-upload.txt` |

**cPanel:** File Manager → **Settings** → enable **Show Hidden Files (dotfiles)**.

**macOS Finder:** `Cmd + Shift + .` to toggle hidden files.

### 8.4 Server `config.php` (first deploy)

On the server:

```bash
cp config.php.example config.php
chmod 600 config.php
```

Set at minimum:

```php
'smtp_host'     => 'gearpointcrm.com',  // cPanel outgoing server (NOT localhost)
'smtp_port'     => 465,
'smtp_secure'   => 'ssl',
'smtp_username' => 'web@gearpointcrm.com',
'smtp_password' => '***',               // mailbox password
'mail_from'     => 'web@gearpointcrm.com',
'mail_to'       => 'web@gearpointcrm.com',
'recaptcha_secret_key' => '***',      // reCAPTCHA secret (server only)
'mail_log_enabled' => true,
'mail_debug_smtp'  => false,           // true only while debugging SMTP
```

cPanel mail settings reference: **Outgoing `gearpointcrm.com`, port 465, SSL/TLS, authentication required.**

### 8.5 PHP version on server

Production has run **PHP 7.2.34**. Code avoids `JSON_THROW_ON_ERROR` (PHP 7.3+).

**Strongly recommend:** cPanel → **MultiPHP Manager** → set domain to **PHP 8.1** or **8.2**.

### 8.6 If `vendor/` is missing on server

SSH or cPanel Terminal:

```bash
cd ~/public_html/api
composer install --no-dev
```

Or upload the local `api/vendor/` folder from your machine after `composer install`.

---

## 9. Post-deploy verification

| Step | URL / action | Expected |
|------|----------------|----------|
| 1 | `https://gearpointcrm.com/` | Home loads |
| 2 | `https://gearpointcrm.com/contact` | Contact page (no 404; `.htaccess` working) |
| 3 | `https://gearpointcrm.com/api/ping.php` | JSON `"ok": true`, checks all true |
| 4 | Submit contact form | Success message **and** email in `web@gearpointcrm.com` inbox (check spam) |
| 5 | `public_html/api/logs/contact.log` | New lines after submit |

---

## 10. Making common changes

### 10.1 Site content (copy, nav, services)

| Area | File |
|------|------|
| Global copy, nav, footer, request types | `src/constants/siteData.js` |
| Pages | `src/pages/*.jsx` |
| Layout | `src/components/layout/` |
| Styles | `src/styles/`, page CSS files |

After edits: `npm run dev` → `npm run build` → upload `dist/`.

### 10.2 Contact form request types

1. Edit `REQUEST_TYPES` in `src/constants/siteData.js`
2. Edit **`ALLOWED_REQUEST_TYPES`** in `api/contact.php` (must match exactly)
3. Rebuild and upload `dist/` + `api/contact.php`

### 10.3 Contact API / mail behavior

| File | Purpose |
|------|---------|
| `api/contact.php` | Validation, rate limit, PHPMailer, JSON responses |
| `api/config.php` | SMTP, reCAPTCHA secret (server only) |
| `src/pages/ContactPage.jsx` | Form UI, `fetch` to `/api/contact.php` |

### 10.4 reCAPTCHA keys

| Where | Key type |
|-------|----------|
| `.env.production` → rebuild | **Site** key (`VITE_RECAPTCHA_SITE_KEY`) |
| `api/config.php` on server | **Secret** key (`recaptcha_secret_key`) |

### 10.5 New front-end routes

1. Add route in `src/App.jsx` (or router setup)
2. Add page component under `src/pages/`
3. Ensure `public/.htaccess` SPA fallback is deployed (all non-file URLs → `index.html`)

---

## 11. Ongoing development workflow

Recommended flow:

1. `git pull origin main`
2. Create feature branch: `git checkout -b feature/your-change`
3. `npm install` / `cd api && composer install` if dependencies changed
4. Develop with `npm run php:api` + `npm run dev`
5. `npm run lint` and `npm run build`
6. Test contact form locally if touched
7. Commit (never `api/config.php`, `node_modules`, `vendor`, `dist`)
8. Push and open PR, or merge to `main`
9. **Deploy:** build locally → upload `dist/` + changed `api/` files to `public_html`
10. Verify `ping.php` and live form submit

### Deploy checklist (copy per release)

- [ ] `npm run build`
- [ ] Upload `dist/*` → `public_html/`
- [ ] Upload changed `api/*.php` and `api/.htaccess` if needed
- [ ] Confirm `public_html/api/config.php` exists on server (not overwritten)
- [ ] Confirm `.htaccess` files present (root + api + data + logs)
- [ ] Hit `/api/ping.php`
- [ ] Test contact form + check inbox and `contact.log`

---

## 12. Monitoring and troubleshooting

### 12.1 Health check

**`GET https://gearpointcrm.com/api/ping.php`**

```json
{
  "ok": true,
  "checks": {
    "php_version": "7.2.34",
    "contact_php": true,
    "config_php": true,
    "vendor_autoload": true,
    "logs_dir_writable": true,
    "contact_log_exists": true
  }
}
```

If `"ok": false`, follow `hint` in JSON (usually missing `vendor/`).

### 12.2 Application log (primary)

**File:** `public_html/api/logs/contact.log`

- Created/append on each contact attempt when `mail_log_enabled` is true
- Protected from web access by `logs/.htaccess`
- Set `mail_debug_smtp` => true temporarily for full SMTP transcript

### 12.3 cPanel error log

**Metrics → Errors** or `error_log` in home directory — may show PHP fatals.  
Note: contact form also uses **`api/logs/contact.log`**; the two are not the same.

### 12.4 Front-end symptoms

| Symptom | Likely cause | Action |
|---------|----------------|--------|
| 404 on `/contact` | Missing root `.htaccess` | Upload `dist/.htaccess` or rename `htaccess-for-upload.txt` |
| “reCAPTCHA not configured” | Build without `VITE_RECAPTCHA_SITE_KEY` | Set `.env.production`, rebuild `dist/` |
| “Something went wrong on our end” + no Technical line | Old JS or non-JSON PHP error | Upload latest `dist/` + `contact.php`; check `ping.php` |
| Technical: HTTP 500 non-JSON | PHP fatal / old PHP | Upgrade PHP; upload latest `contact.php` |
| Success but no email | SMTP accepted, delivery issue | Read `contact.log`; verify `smtp_host` = `gearpointcrm.com`; check spam |
| Technical: missing vendor | No `api/vendor/` | `composer install` or upload `vendor/` |

### 12.5 Empty folders (normal)

| Folder | When files appear |
|--------|-------------------|
| `api/data/ratelimit/` | After first form submission (rate limit JSON per IP) |
| `api/logs/` | `contact.log` after first logged request |

Folders must **exist** and be **writable** even when empty.

### 12.6 Security monitoring

- Rotate mailbox and reCAPTCHA keys if exposed
- Never commit `api/config.php` or passwords in chat/tickets
- Remove or password-protect `ping.php` when no longer needed for diagnostics
- Keep `mail_debug_smtp` **false** in production when stable

---

## 13. Repository structure (quick map)

```
gearpoint-crm/
├── public/                 # Static assets copied into dist/ on build
│   ├── .htaccess           # SPA rules → dist/.htaccess
│   ├── htaccess-for-upload.txt
│   └── favicon.ico
├── src/                    # React source
│   ├── pages/              # Route pages (ContactPage.jsx, …)
│   ├── components/
│   └── constants/siteData.js
├── api/
│   ├── contact.php         # Contact JSON API
│   ├── ping.php            # Diagnostics
│   ├── config.php.example  # Template (commit)
│   ├── config.php          # Secrets (DO NOT commit)
│   ├── vendor/             # Composer (DO NOT commit)
│   ├── data/ratelimit/     # Runtime rate-limit files
│   └── logs/               # contact.log
├── dist/                   # npm run build output (DO NOT commit)
├── .env.production         # Build-time reCAPTCHA site key
├── package.json
├── vite.config.js
└── DEVELOPER.md            # This file
```

---

## 14. Contacts and credentials handoff

Provide the developer **securely** (password manager, not Git):

- cPanel / Namecheap login
- `web@gearpointcrm.com` mailbox password (for `api/config.php`)
- Google reCAPTCHA admin access (site + secret keys for production)
- GitHub org access to `SolisysDigital/Gearpoint-crm`

---

## 15. Summary

| Task | Command / location |
|------|---------------------|
| Install JS deps | `npm install` |
| Install PHP deps | `cd api && composer install` |
| Local dev | `npm run php:api` + `npm run dev` |
| Production build | `npm run build` → `dist/` |
| Deploy site | Upload `dist/*` → `public_html/` |
| Deploy API | Upload `api/` (incl. `vendor/`, `config.php` on server) |
| Health check | `/api/ping.php` |
| Mail debug log | `api/logs/contact.log` |
| Git remote | `https://github.com/SolisysDigital/Gearpoint-crm` |

For questions about business copy or DNS/email DNS (SPF/DKIM), coordinate with the account owner; this repo covers the **website application** only.
