# Kitbox Launch & Distribution Checklist

Everything inside the app is built and ready for launch (24 client-side tools, 5 SEO guides, 38 prerendered pages, batch HEIC/image ZIP conversion, 3 Invoice PDF templates, 15 currencies, global drag-and-drop file launcher, liquid-glass UI, and PWA offline support).

Below are the remaining **external** steps only you can complete outside the codebase.

---

## 1. Custom Domain Switchover (Optional, Strongly Recommended)

Moving from `https://kitbox-1.ai.studio/` to a memorable domain (e.g. `kitbox.app`, `getkitbox.com`) improves brand trust, Search Console indexing, and AdSense approval odds.

1. Purchase your domain and configure DNS pointing to your hosting deployment with HTTPS enabled.
2. Update build-time environment variable:
   ```bash
   VITE_SITE_URL=https://your-custom-domain.com
   ```
3. Rebuild and redeploy so `canonical`, `og:url`, `sitemap.xml`, `robots.txt`, `llms.txt`, `llms-full.txt`, and `opensearch.xml` regenerate with the new origin.
4. Set a permanent `301` redirect from the old URL to the new domain if your host supports it.
5. Verify the new property in **Google Search Console** and resubmit `https://your-custom-domain.com/sitemap.xml`.
6. Also submit your sitemap to **Bing Webmaster Tools** (powers Bing, DuckDuckGo, and Copilot discovery).

---

## 2. Environment Variables (Public Contact, Analytics & Monetization)

Set these in your hosting environment before rebuilding (`npm run build`). Do **not** commit real secrets to git.

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_SITE_URL` | Canonical production origin (no trailing slash) | `https://kitbox-1.ai.studio` |
| `VITE_CONTACT_EMAIL` | Public support email rendered on `/contact/` | `hello@yourdomain.com` |
| `VITE_CF_BEACON_TOKEN` | Privacy-friendly Cloudflare Web Analytics token | `(32-char hex token)` |
| `VITE_PLAUSIBLE_DOMAIN` | Optional Plausible Analytics domain | `yourdomain.com` |
| `VITE_ADSENSE_PUB_ID` | Generates `dist/ads.txt` after AdSense approval | `ca-pub-1234567890123456` |

> Tip: Before adding a personal email to `VITE_CONTACT_EMAIL`, consider creating a dedicated alias (like `support@yourdomain.com`) so your personal inbox stays private.

---

## 3. Pre-Launch Quality Check

- [ ] Republish the latest production build after completing any env var updates.
- [ ] Confirm `https://<domain>/sitemap.xml` returns HTTP `200`, `application/xml`, and 38 URLs.
- [ ] Confirm `https://<domain>/guides/convert-heic-to-jpg-offline/` opens cleanly.
- [ ] Test installing Kitbox as a PWA on iPhone Safari (Share -> Add to Home Screen) and Android Chrome.
- [ ] Confirm `/contact/` shows your intended public support email before applying for AdSense.

---

## 4. Ready-to-Post Community Drafts

### Product Hunt
- **Tagline (58 chars):** `24 free browser tools that never upload your files`
- **Description:**
  > I built Kitbox by Auris Technologies because simple tasks—merging two PDFs, converting iPhone HEIC photos to JPG, erasing a product background, or creating a signed invoice—shouldn't require creating an account, watching pop-ups, or uploading private documents to a random server.
  >
  > Everything runs 100% locally in your browser with zero sign-up, works offline as a PWA, and lets you hand off files between tools (e.g. Signature Pad -> Invoice Maker, or Batch HEIC Converter -> ZIP download).
- **First Comment Idea:** Share why you built it, list your 3 favorite chained workflows, and ask which single tool people wish existed locally next.

### Hacker News (`Show HN`)
- **Title:** `Show HN: Kitbox – 24 client-side tools (PDF merge, HEIC batch ZIP, signed invoices)`
- **Body:**
  > Hi HN, I put together Kitbox, a collection of 24 everyday browser utilities designed so files stay strictly on your device. Highlights include a batch HEIC/image converter with client-side ZIP packaging, local PDF merge/split, background removal, OCR, QR studio, DST-aware world time zones, and a local-storage invoice builder with 3 PDF templates and 15 currencies.
  >
  > Built with React, TypeScript, Vite, Tailwind, and vite-plugin-pwa with static prerendered pages so it loads fast and works offline. Happy to hear feedback on any edge cases or tool ideas.

### Reddit Draft (e.g. r/SideProject, r/webdev, r/freelance — check each subreddit's self-promo rules first)
- **Title:** `I built a free, no-upload alternative for everyday tools (batch HEIC to ZIP, PDF merge/split, signed invoices, OCR)`
- **Body:**
  > Got tired of hitting paywalls and upload limits for basic tasks like converting a folder of iPhone HEIC photos or combining two contracts into one PDF. I built **Kitbox**, a free suite of 24 tools that run directly inside your browser—no accounts, no watermarks, and files never leave your device.
  >
  > You can even drag files anywhere on the site to jump straight into the right tool, or chain them together (draw a signature -> attach directly to a PDF invoice in 15 currencies).
  >
  > Would love to know what feels rough or which utility you'd want added next!

---

## 5. Three 30-Second Demo Video Scripts

### Demo 1: Batch iPhone HEIC -> JPG/WebP ZIP (TikTok / Reels / Shorts)
1. **0–4s (Hook):** *"Stop uploading your iPhone photos to sketchy HEIC converters."*
2. **4–16s (Action):** Drag 5 `.heic` photos onto Kitbox -> show them populating the local queue -> switch format to JPG/WebP -> show size savings percentage.
3. **16–25s (Payoff):** Click **Download All as ZIP** -> *"No uploads, no watermarks, runs completely offline."*
4. **25–30s (CTA):** Show URL on screen: *"Free in your browser—bookmark it."*

### Demo 2: Signature Pad -> PDF Invoice in 15 Currencies
1. **0–4s (Hook):** *"Send a clean, signed PDF invoice in 20 seconds with zero SaaS fees."*
2. **4–14s (Action):** Quickly sketch signature in **Signature Pad** -> click **Send to Invoice Maker**.
3. **14–24s (Action):** Flip between **Classic**, **Modern Accent**, and **Minimal** templates while switching currency (e.g. USD -> EUR -> NGN) -> watch the live preview update.
4. **24–30s (Payoff):** Click **Download PDF** -> show crisp exported invoice with signature attached.

### Demo 3: Background Remover + Global Drag-and-Drop Launcher
1. **0–4s (Hook):** *"Drag any photo onto this site and watch what happens."*
2. **4–14s (Action):** Drag a product photo onto the Kitbox home screen -> frosted glass launcher pops up -> click **Background Remover**.
3. **14–24s (Action):** Show instant transparent cutout, refine tolerance slightly, export clean PNG with zero watermark.
4. **24–30s (CTA):** *"24 free tools, zero sign-ups, everything stays on your device."*
