# Fist Bump — The Kids Club website: deployment guide

Hosting: **GitHub Pages** (free, includes HTTPS)
Domain: your domain from **GoDaddy**

Throughout this guide, replace:
- `yourdomain.com` with your real domain (for example `fistbumpkids.in`)
- `YOUR-USERNAME` with your GitHub username

---

## Step 0: Personalise the site before uploading

| File | What to change |
|---|---|
| `script.js` (line 2) | `WHATSAPP_NUMBER = '910000000000'`: your WhatsApp number, 91 + 10 digits, no spaces or + |
| `index.html` (Contact section) | Centre address, phone number (`tel:+91…`), email |
| `index.html` (top, `<title>` and `description`) | Change "Chennai" if you open in another area |

Open `index.html` in your browser and check everything before you upload it.

---

## Step 1: Create a GitHub account and repository

1. Sign up at https://github.com (free).
2. Click **+** (top right), then **New repository**.
3. Repository name: `fistbump-website`
4. Visibility: **Public**. GitHub Pages is free for public repositories.
5. Click **Create repository**.

## Step 2: Upload the website files

**Option A: in the browser (easiest)**
1. In the new repository, click **uploading an existing file**.
2. Drag in **everything inside** the website folder: `index.html`, `styles.css`, `script.js`, `DEPLOYMENT.md` and the whole `assets` folder.
   `index.html` must be at the top level of the repository, not inside another folder.
3. Commit message: `First version of website`, then click **Commit changes**.

**Option B: with Git on your computer**
```bash
cd path/to/website
git init
git add .
git commit -m "First version of website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/fistbump-website.git
git push -u origin main
```

## Step 3: Turn on GitHub Pages

1. In the repository, go to **Settings**, then **Pages** (left menu).
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to `main`, folder to `/ (root)`, then click **Save**.
4. After 1–2 minutes the site is live at:
   `https://YOUR-USERNAME.github.io/fistbump-website/`

---

## Step 4: Connect your GoDaddy domain

### 4a. Add the domain in GitHub
1. Go to **Settings**, then **Pages**, then **Custom domain**.
2. Type `www.yourdomain.com` and click **Save**.
   GitHub adds a `CNAME` file to your repository automatically. Don't delete it.

### 4b. Add DNS records in GoDaddy
1. Log in to GoDaddy, go to **My Products**, find your domain, and click **DNS** (or **Manage DNS**).
2. **Delete** any existing **A** record with name `@` (often "Parked"), and any existing **CNAME** with name `www`.
3. Add these records:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | @ | 185.199.108.153 | 1 hour |
| A | @ | 185.199.109.153 | 1 hour |
| A | @ | 185.199.110.153 | 1 hour |
| A | @ | 185.199.111.153 | 1 hour |
| CNAME | www | YOUR-USERNAME.github.io | 1 hour |

Notes:
- The CNAME value is only `YOUR-USERNAME.github.io`, without the repository name.
- Optional, for IPv6: add AAAA records for `@` with the values `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`.
- If GoDaddy has **Domain Forwarding** turned on for this domain, turn it off.

### 4c. Wait, then turn on HTTPS
1. DNS changes usually take 15 minutes to a few hours, and occasionally up to 48 hours.
2. Go back to **Settings**, then **Pages**. When the DNS check shows a green tick, tick **Enforce HTTPS**.
   If the box is greyed out, wait a little longer while GitHub issues the free SSL certificate.
3. Test `yourdomain.com` and `www.yourdomain.com`. Both should open the site with the padlock.

### 4d. (Recommended) Verify the domain in GitHub
This stops anyone else from using your domain on GitHub.
1. Go to your GitHub **profile picture**, then **Settings**, then **Pages**, then **Add a domain**.
2. GitHub gives you a **TXT** record. Add it in GoDaddy DNS exactly as shown.
3. Click **Verify** in GitHub.

---

## Updating the website later
- **Browser:** open the file in GitHub, click the pencil (Edit), make changes, then click **Commit changes**.
- **Git:** `git add . && git commit -m "Update prices" && git push`

The live site updates in about a minute. Press Ctrl+F5 to refresh without the cache.

## Troubleshooting

| Problem | Fix |
|---|---|
| 404 "There isn't a GitHub Pages site here" | Check that `index.html` is at the top level of the repository and that Pages uses `main` / root |
| Domain shows the GoDaddy parked page | Delete the old parked A record and turn off forwarding; wait for DNS to update |
| "Domain does not resolve to the GitHub Pages server" | Recheck all 4 A records and the www CNAME; check them at https://dnschecker.org |
| "Enforce HTTPS" is greyed out | Wait up to 24 hours after DNS is correct; remove and re-add the custom domain if it stays grey |
| Custom domain removed after an upload | Don't delete the `CNAME` file from the repository; re-enter the domain in Settings → Pages |
| WhatsApp button opens the wrong number | Fix `WHATSAPP_NUMBER` in `script.js` |
