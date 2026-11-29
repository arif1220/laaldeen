# GitHub -> Hostinger VIP Shared Hosting Deployment Guide

Your **LAALDEEN & SON'S / Tiles Crafts** repository is configured for **GitHub push + automatic Hostinger live deployment**.

---

## Step 1: Push Project to GitHub

1. Create a new repository on GitHub (public or private).
2. Run locally inside this project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial full-stack release for LAALDEEN & SON'S / Tiles Crafts"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

---

## Step 2A: Auto-Deploy `public_html` via GitHub Actions (Zero Database Setup Needed)

Every push to `main` automatically runs TypeScript checks, unit tests, builds `deploy_public_html/`, and uploads it live to Hostinger `public_html/` via FTPS. **No MySQL database setup is required** — the PHP API automatically persists enquiries, uploaded photos, newsletter subscribers, and admin credentials inside `api/uploads/` (protected by `.htaccess`).

1. **Add FTP Secrets in GitHub:**
   - Open **hPanel -> Files -> FTP Accounts** and copy your FTP Hostname/IP, Username, and Password.
   - In your GitHub repository go to **Settings -> Secrets and variables -> Actions -> New repository secret** and add:
     - `HOSTINGER_FTP_SERVER`
     - `HOSTINGER_FTP_USERNAME`
     - `HOSTINGER_FTP_PASSWORD`
2. **Push to `main` & Claim Admin:**
   - Push to `main` (or click **Actions -> Build & Deploy to Hostinger -> Run workflow**).
   - Once deployed, visit `https://yourdomain.com/sign-in` once to claim your admin email & password — no `config.php` or MySQL creation required!
   - *(Optional: If you prefer MySQL later, import `hostinger/schema.sql` in phpMyAdmin and create `public_html/api/config.php` from `config.example.php`.)*

*(Without FTP secrets, GitHub Actions still builds and attaches a ready-to-upload `hostinger-public-html` ZIP artifact under the Actions tab.)*

---

## Step 2B: Alternative — Hostinger Node.js Web App Connected to GitHub

If your Hostinger plan has **Node.js** enabled in hPanel:

1. Connect your GitHub repository under **hPanel -> Websites -> Node.js**.
2. **Important:** Set **Root directory** to **`/`** (or **`.`**) — **do NOT select `.github`** (otherwise Hostinger fails with `ERROR: package.json file not found`).
3. Set **Framework** to **Express**, **Node version** to `22.x`, **Build command** to `npm run build` (or `npm install && npm run build`), and **Start command** to `npm start` (or `node server.ts`).
4. Add environment variables in hPanel:
   - `NODE_ENV=production`
   - `SESSION_SECRET=<random 64-character hex string>`
   - `ADMIN_PASSCODE=<optional admin passcode>`

---

## Step 3: Claim Your Admin Account Live

Once live on your domain, open `https://yourdomain.com/sign-in` once to set your admin email and password (or manage leads anytime at `/admin`).
