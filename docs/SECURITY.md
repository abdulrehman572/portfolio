# Security and reliability · 45 checks

App means a control in the application code. Host and provider settings require their own verification. Checked this release means a local check passed when the ZIP was created. No scan proves the absence of vulnerabilities.

## Browser

| # | Control | Coverage | Implementation or next action |
| --- | --- | --- | --- |
| 1 | HTTPS | Host | Use the hosted HTTPS domain. TLS policy belongs to the host. |
| 2 | HSTS | App + host | The application requests one year of HTTPS enforcement. Verify edge delivery after domain changes. |
| 3 | Content policy | App | Same-origin scripts and requests. Inline styles support animations. Embedded objects are blocked. |
| 4 | XSS | App | Encode HTML, escape embedded data and use text-only editing. |
| 5 | CSRF | App | Writes require this site’s origin, a custom request header and the expected content type. |
| 6 | Framing | App | Application pages deny third-party framing. The editor creates a local preview document. |
| 7 | Cookies | Host | Sign-in cookies are platform managed. Verify Secure, HttpOnly and SameSite with the host. |
| 8 | Dependencies | Checked this release | Versions are locked. Schedule advisory scans and review updates before each release. |

## Owner access

| # | Control | Coverage | Implementation or next action |
| --- | --- | --- | --- |
| 9 | Authentication | App + host | Sign in with ChatGPT. |
| 10 | Authorization | App | The server matches the owner email and locks access to the first matching site-specific account ID. |
| 11 | Passwords | Provider | No local passwords or password hashes. Authentication is delegated. |
| 12 | MFA | Owner action | Enable multi-factor authentication on your ChatGPT account. The studio cannot enforce it. |
| 13 | Sessions | Host | Sign out from the sidebar. Session expiry and token rotation are managed by the provider. |
| 14 | Least privilege | App | Only the owner can read drafts, messages and history or change content. |

## Backend and API

| # | Control | Coverage | Implementation or next action |
| --- | --- | --- | --- |
| 15 | Validation | App | Server schemas bound record types, lengths and counts. |
| 16 | Output | App | Render saved copy and messages as text. |
| 17 | Queries | App | Database values use parameter binding. |
| 18 | Limits | App + host | Six contact attempts per network address per 15-minute window. Shared networks can share the limit. |
| 19 | CORS | App | Same-origin access only. No cross-origin grants. |
| 20 | SSRF | App | The server does not retrieve visitor-supplied links. |
| 21 | Images | Partial | Owner-only uploads are resized in the editor, checked for type, signature and size on the server and assigned random names. No malware scanner. |
| 22 | Secrets | App + host | Owner configuration is stored as a hosting secret. |
| 23 | Errors | App | Visitors receive safe errors without stack traces. |
| 24 | Request limits | App + host | Size bounds and timed body reads. Hosting controls execution limits. |
| 25 | Spam | Partial | A hidden field and throttling reduce basic spam. Add a managed challenge if abuse rises. |

## Data integrity

| # | Control | Coverage | Implementation or next action |
| --- | --- | --- | --- |
| 26 | Constraints | App | Unique edit IDs, primary keys, required fields and allowed status values. Records are self-contained. |
| 27 | Atomic writes | App | Saving publishes or drafts a complete document in one database statement. |
| 28 | Concurrent edits | App | Stale version numbers are rejected. Export unsaved changes before reloading. |
| 29 | Repeated requests | App | Stable submission and edit IDs prevent duplicate writes on retries. |
| 30 | At-rest encryption | Verify with host | Confirm the platform’s data and backup encryption terms before accepting sensitive data. |
| 31 | Database access | App | Only the server receives database and object-storage bindings. |
| 32 | Backups | Local drill only | Use History for content rollback. Export content before major changes. Arrange separate database and image backups, verify available recovery windows and rehearse full restores quarterly. |
| 33 | Migrations | Local test | Apply versioned, additive schema changes and test them locally before deployment. |

## Reliability and privacy

| # | Control | Coverage | Implementation or next action |
| --- | --- | --- | --- |
| 34 | Logging | App only | App events contain revision numbers and generic error types. No inquiry text in application logs. |
| 35 | Alerts | Planned | Connect external uptime checks and owner alerts for failures and unusual message volume. |
| 36 | Health | App only | /health checks database availability. It does not verify email or image storage. |
| 37 | Retries | App only | The editor retries a lost connection once for safe requests. The contact form keeps its request ID for manual retries. |
| 38 | Caching | App + host | Static assets use the hosting network. Sensitive responses and rendered content use no-store. |
| 39 | DDoS | Verify with host | Review the host’s edge protections and escalation procedure. |
| 40 | Firewall | Planned | Confirm available WAF controls with the host. Custom rules have not been provisioned. |
| 41 | Testing | Local tests | Run the included functional tests before changes. Repeat mobile, owner and visitor checks. |
| 42 | Releases | Manual releases | Use Sites versions for code rollback and History for content. Automated CI remains to be connected. |
| 43 | Failover | Verify with host | Hosting manages availability. Define recovery targets and test failover before committing to an uptime guarantee. |
| 44 | Assurance | Planned | Arrange an independent authorized security assessment before accepting sensitive work. |
| 45 | Data minimization | App only | Only inquiry fields, time, status and ID are stored. Messages disappear after 90 days and are purged on subsequent activity. Image uploads remain in storage for revision recovery. |

## Operational priorities

1. Turn on MFA for the owner account. Verify that only your signed-in identity opens the studio, sign out on shared devices and keep the local ZIP private.
2. Check the inbox regularly. Connect uptime monitoring to /health and arrange owner alerts for outages, unusually high request volume and repeated failures.
3. Confirm transport, cookie, encryption, WAF, traffic filtering and recovery guarantees with your hosting provider. Arrange restricted, encrypted backups of both records and media. Rehearse a full restore regularly.
4. Before each release, run the functional tests, review dependency advisories, preview the layout across devices and keep the last known-good build. Arrange an independent security review before collecting sensitive data.

The local launcher binds only to loopback, uses an HTTP-only SameSite Strict session cookie over local HTTP and removes HSTS. It must stay local. The hosted site delegates sessions to the identity provider.
