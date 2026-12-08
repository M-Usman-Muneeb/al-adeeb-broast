# Lighthouse, mobile emulation

http://localhost:3100/, Lighthouse 13.7.0, 2026-12-08T12:24:13.503Z. mobile (Lighthouse default: Moto G Power, slow 4G, 4x CPU throttle). Local QA build (`npm run start:qa`), headless Chrome on this Mac; not a real phone.

| | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| **median** | 99 | 100 | 100 | 100 | 1.66 s | 0 | 108 ms |
| run 1 | 99 | 100 | 100 | 100 | 1.67 s | 0 | 95 ms |
| run 2 | 99 | 100 | 100 | 100 | 1.66 s | 0 | 108 ms |
| run 3 | 99 | 100 | 100 | 100 | 1.66 s | 0 | 111 ms |

Audits under 0.9 (median run): none

An earlier run the same day (before the critique fixes) had one cold outlier: Performance 89, TBT 415 ms; its other two runs were 99.
