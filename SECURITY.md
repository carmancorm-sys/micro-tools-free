# Security Policy

Micro-Tools Studio takes security and buyer privacy seriously. All web calculators and Chrome browser extensions in this repository are **100% client-side, zero-backend, zero-macro, MIT-licensed** tools with strict Content Security Policy (CSP) headers on the hosted site.

## Supported Versions

| Component | Current Source | Notes |
| :--- | :--- | :--- |
| Live Web Calculators (`2A`–`2F`) | `https://micro-tools-studio.pages.dev/` | Strict CSP, HSTS, `nosniff`, `#s=` hash-only state |
| `3A` MakerWorld/Printables Cost Badge | `v1.0.4` (live tag `v1.0.3`) | Manifest V3, `storage` permission only |
| `3B` eBay/Jawa Flip Margin Badge | `v1.0.2` (live tag `3b-v1.0.1`) | Manifest V3, `storage` permission only |

## Reporting a Vulnerability

Please report security issues (e.g., XSS, unsafe DOM parsing, CSP bypass, or unexpectedly broad permissions) responsibly via **GitHub Issues** (or private Security Advisories if enabled) at:
https://github.com/carmancorm-sys/micro-tools-free/issues

Do **not** post real credentials, personal information, or private marketplace account data in public reports.

## Scope & Disclaimers
These tools provide **estimates only** for educational, planning, and hobby workflows — they are not PE-certified engineering, legal, tax/CPA, medical, or investment advice. See https://micro-tools-studio.pages.dev/terms.
