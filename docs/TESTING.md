# Verification record · 21 December 2026

Run `node local/test.mjs` from a freshly extracted download to check the packaged backend without installing packages. After `npm ci`, run `npm test` for the source-level and HTTP tests, and `npm audit` to refresh the dependency scan. Tests use temporary data only.

| Area | What was checked | Result |
| --- | --- | --- |
| Build | Production Worker and client assets, JavaScript parsing | Passed. The build reported source-map warnings and an unclassified framework route. The Worker handles the site routes directly. |
| Database | SQL migration against SQLite, integrity check, owner constraint, publish and state constraints, duplicate request, two competing edits | Passed. One edit succeeded and the stale edit returned 409. |
| Access | Missing owner, different owner email, different stable ID, anonymous drafts and media, cross-origin writes, missing custom header | Passed against test fixtures. The live owner session opened the editor and its preview. Guest and non-owner checks used test fixtures. |
| Local login | Wrong code, correct code, fresh cookie, sign-out, restart, ignored client-supplied identity headers | Passed in the loopback adapter. |
| Editing | Private save and reload, publication, hidden sections, original version restore, encoded content, validation and five custom section layouts | Passed in local browser and API tests. |
| Contact | Local form to private inbox, duplicate request, honeypot, allowed topic, rate limit, status change and deletion | Passed using synthetic messages. |
| Media | Bad input rejected, owner image readable privately, published image available, data retained after local restore | Passed. No malware scanner is included. |
| Recovery | Closed the test server, copied the SQLite database and media to another folder, opened it, checked page, owner access, inbox and image | Passed locally. Hosted recovery needs a separate rehearsal. |
| Layout | Chromium frames in phone, landscape, tablet and desktop dimensions | No page-level horizontal overflow in the 22 sizes below. Visually inspected mobile gallery, sticky menu, forms, service cards, 3D process and editor preview. |
| Packages | Production-only scan followed by full locked dependency scan after updates | Both reported zero known vulnerabilities at the time of the check. |

## Layout coverage

The viewport sizes in CSS pixels were 320×568, 360×740, 375×650, 390×844, 412×916, 480×740, 530×740, 568×320, 667×375, 700×840, 701×860, 720×450, 768×1024, 820×1180, 850×712, 851×712, 915×412, 1024×768, 1071×750, 1280×800, 1440×900 and 1920×1080. The browser checks used simulated viewport sizes. The small-screen gallery uses one project per view. Swipe, arrow controls and the details dialog share the same project index. Long content can still scroll vertically.

## Repeat before a release

1. In a signed-out browser, check the public navigation, motion toggle, hero links, keyboard focus, mobile menu, all three demos, accordion and inquiry form.
2. Use the owner account to review the studio. Save a draft in a staging copy, compare it from a signed-out window, publish there and recover the previous revision. Confirm that an unrelated account cannot open the studio.
3. Check the phone layout with long headings, keyboard open, large text, reduced motion and portrait and landscape orientation. Recheck physical iOS Safari and Android Chrome, desktop Firefox and Safari.
4. Run the included tests, audit dependencies and verify that a clean build includes the SQL migration. Retain a copy of media with database backups.

This is a functional verification record. Physical device certification, all-browser compatibility, performance benchmarks under traffic, an independent penetration test, external monitoring, host-level WAF checks, recovery objectives and production failover were outside these checks. No production inquiry was submitted.

## Final interaction review

In the last mobile pass, the 320-pixel checkout showed two notebooks at Rs 500. Removing one updated the total to Rs 250. The adjacent 390-pixel camera demo displayed the sample lobby event. The 445-pixel puzzle gave a hint for 24. All three dialogs kept their controls inside the viewport. The desktop review covered the portrait, sticky navigation, work index and project preview. The 22-size measurement pass preceded the final copy and demo styling changes.
