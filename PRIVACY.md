# Privacy Notice — Micro-Tools Studio Open-Source Tools

**Last updated:** 2026-12-26

Micro-Tools Studio's free web calculators (`https://micro-tools-studio.pages.dev/`) and Manifest V3 Chrome browser extensions are designed to collect **zero personal data** by default:

- **No accounts, logins, ads, analytics, or tracking cookies.**
- **Local browser storage only:**
  - Web calculators save inputs strictly in your browser's `localStorage` (functional convenience only — wipe anytime using the **Clear localStorage** control on the [live Privacy Notice](https://micro-tools-studio.pages.dev/privacy)).
  - **Share Link** encodes calculator inputs in the URL **hash fragment** (`#s=...`), which browsers do not send in HTTP requests to servers.
  - Chrome extensions (`3A` and `3B`) use only the `storage` permission (`chrome.storage.sync`) to remember your editable pricing/fee defaults and read visible numeric specs strictly on the matched model/listing pages. No data leaves your browser.
- **Hosting infrastructure:** The live site is served on Cloudflare Pages, which processes standard edge network metadata (such as IP address and request logs) strictly for security, routing, and reliability under Cloudflare's DPA / standard contractual terms.
- **Full policy & terms:**
  - Live Privacy Notice: https://micro-tools-studio.pages.dev/privacy
  - Terms & Disclaimers: https://micro-tools-studio.pages.dev/terms
- **Questions or requests:** Open an issue in https://github.com/carmancorm-sys/micro-tools-free/issues.
