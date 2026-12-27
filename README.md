# Micro-Tools Studio — Free Maker, Robotics, PC & VR Tools

Open-source client-side calculators and a lightweight Chrome extension — **zero login, zero tracking, zero ads, 100% browser-side.**

## Live Free Web Calculators (`https://micro-tools-studio.pages.dev/`)

| Tool | Live URL | What It Does |
| :--- | :--- | :--- |
| **3D Print Cost & AMS Waste** | [Launch →](https://micro-tools-studio.pages.dev/3d-print-calc) | Bambu Lab purge waste, prime tower, wear, electricity, failure buffer & estimated Etsy reverse-fee pricing with PDF quotes. |
| **Print Farm Batch & Spool Estimator** | [Launch →](https://micro-tools-studio.pages.dev/print-batch-calc) | Multi-printer batch turnaround days, estimated spool count w/ AMS & failure buffer, and annual waste cost. |
| **MechE & Robotics Quick Calc** | [Launch →](https://micro-tools-studio.pages.dev/meche-robotics-calc) | Motor & gearbox sizing (9-ratio sweep), ASME Y14.5 1D tolerance stack-up, beam deflection & ISO M2–M12 bolt torque. |
| **LiPo Runtime & AWG Wire Gauge** | [Launch →](https://micro-tools-studio.pages.dev/battery-awg-calc) | 2S–6S runtime, C-rating safety check, copper round-trip V-drop %, I²R loss & recommended connector class (open-air est.). |
| **PC Build, PSU & Flip Profit** | [Launch →](https://micro-tools-studio.pages.dev/pc-calc) | Total build budget, PSU headroom (×1.35), \$/FPS value & configurable reverse fees for eBay (`13.6%+$0.40`), Jawa & Facebook flips. |
| **PCVR & Sim-Rig Planner** | [Launch →](https://micro-tools-studio.pages.dev/pcvr-planner) | Per-eye render pixel rate vs 4K@60, wireless/Link bitrate overhead, room-scale playspace check & VR rig budget. |

## Free Chrome Browser Extensions (Manifest V3 — Unpacked `.zip`, Client-Side, Zero Tracking)
*(Browser extensions only — not standalone desktop apps or paid websites.)*
- **3D Print Cost & Profit Badge (source `v1.0.4`, live tag `v1.0.3`):** [GitHub Release v1.0.3](https://github.com/carmancorm-sys/micro-tools-free/releases/tag/v1.0.3)
  - Adds a collapsible filament cost, wear, failure buffer & `.99` reverse-fee price badge directly on **MakerWorld** and **Printables** model pages (SPA-safe, ignores `"14h ago"` timestamps, includes 1-click **Copy Quote Summary**).
  - Install: unzip → `chrome://extensions` → **Developer mode** → **Load unpacked** → choose `chrome-extension/3d-print-cost-badge`.
- **eBay & Jawa PC Flip Margin Badge (source `v1.0.2`, live tag `3b-v1.0.1`):** [GitHub Release 3b-v1.0.1](https://github.com/carmancorm-sys/micro-tools-free/releases/tag/3b-v1.0.1)
  - Shows estimated eBay (`13.6% + $0.40`) / Jawa (`12.0%`) seller fees (editable), net payout, max safe buy price, and 1-click **Copy Margin Summary** right on hardware listings.
  - Install: unzip → `chrome://extensions` → **Developer mode** → **Load unpacked** → choose `chrome-extension/ebay-jawa-flip-badge`.

## Optional Offline Excel / Google Sheets (`.xlsx`) Calculation Suites
Zero-macro `.xlsx` calculation workbooks (NOT web apps/subscriptions) with full SKU/order logs, auto-deducting spool inventory, BOM rollups, PDF Quick-Start Guides & editable fee tables: **[Micro-Tools Studio on Gumroad →](https://carmancorm.gumroad.com/)**

## Privacy, Disclaimers & License
- **Privacy Policy:** [PRIVACY.md](PRIVACY.md) · [Live Privacy Notice](https://micro-tools-studio.pages.dev/privacy)
- **Security Policy:** [SECURITY.md](SECURITY.md)
- **Terms & Engineering/Fee Disclaimers:** [Live Terms](https://micro-tools-studio.pages.dev/terms) *(estimates only — not PE-certified, legal, tax, medical, or investment advice)*
- **License:** MIT © Micro-Tools Studio
