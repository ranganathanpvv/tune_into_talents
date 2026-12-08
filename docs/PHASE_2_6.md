# Phase 2.6 — Production readiness
Incremental homepage patch. Back up local edits before merging. No backend, database, media or settings files included.

Changes: skip link, main landmark, keyboard focus, mobile touch targets, 4-column swaras at <=420px, reduced canvas workload on narrow screens, isolated component initialization failures, favicon and descriptive metadata. Existing harmony selectors updated for main wrapper. CDN dependencies remain; do not remove until a compiled Tailwind build is validated.

## Local acceptance
Test at 320, 375, 390, 768 and desktop widths; keyboard Tab/Shift+Tab, Enter, Escape; reduced motion; actual Android/iOS audio; all booking links; admin login; no console errors. Run Chrome Lighthouse mobile in an incognito window, three runs, record median and investigate regressions. Targets (not measured): LCP <=2.5s, CLS <=0.1, INP <=200ms (field data). Lighthouse lab TBT is not INP. Verify media permissions, real photos/recordings, correct price and production secrets. Disable temporary test assets. Confirm no sensitive files are tracked. Ambient shruti deferred.
