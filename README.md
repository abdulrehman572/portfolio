# Rehman Digital · Abdul Rehman

This project contains the public portfolio, private editor, contact inbox, Worker backend, SQL migrations, tests and an offline launcher. The live portfolio uses its own database. The download starts with the same original design and empty private tables. No real inbox messages, session codes or private hosting secrets are included.

## Open the downloaded copy

1. Install Node.js 24 or use an existing Node.js 24 installation. The tests used Node.js 24.24.0.
2. Extract the entire archive to a writable folder. On Windows, double-click **Start-Portfolio.cmd**. On macOS or Linux, open a terminal in the extracted project and run `node local/run.mjs`. Leave the terminal open.
3. Visit [the local portfolio](http://127.0.0.1:4130/) and [the local editor](http://127.0.0.1:4130/admin). Enter the access code printed by the terminal. Restarting the server changes the code, while your locally saved edits persist.
4. To stop, press Ctrl+C in the terminal. If the port is taken, set the environment variable `PORT` to a free port and use the address printed at startup.

The ZIP contains a prebuilt server, so this path needs no package installation or database setup. Double-clicking an HTML file cannot start the backend. The local process listens only on your own computer. Do not expose it through a tunnel or use it as a public login service. Keep the folder private on shared computers.

## Publish changes without coding

- **Online** — Open [Portfolio studio](https://rehman-digital-portfolio.rustygibbon256.chatgpt.site/admin) and use the ChatGPT account that owns the Site. Ordinary visitors need no login. Keep your account protected with multi-factor authentication.
- **Edit** — Choose a section. Change copy, labels, links, visibility, order, projects, images or service details. Brand & style controls the title, search description, palette, typeface, spacing and motion. Use the Hero switches for models, orbits and rotating text.
- **Add content** — Add section offers Feature, Swipe, Cards, FAQ and Text. Enable Show in navigation when useful. The six original sections can be moved and hidden. You can include up to 18 additional sections, 25 projects and 15 services. Each custom collection holds up to 16 items and the editor request limit is 175,000 bytes. The animated process has three editable stages. New 3D geometry, demo logic and custom layouts require code.
- **Review** — Use Phone and Desktop preview, then Save draft. Changes stay private until Publish is confirmed. Unsaved changes live in the current tab. If another tab saves first, export your work before reloading.
- **Recover** — Use History to restore an earlier version into the editor and review it before publishing. Export content saves a JSON snapshot with references to images. Keep a separate copy of original images. An uploaded image reference works only where that image is stored. When transferring content between local and hosted copies, upload the pictures again at the destination.
- **Inquiries** — Inbox lets you search the current page of messages, update status, delete or reply using your email app. Visitors receive an on-page confirmation. There is no automatic email delivery. Use Security plan to review all 45 controls.

## Project map

| Path | Purpose |
| --- | --- |
| `worker/index.ts` and `worker/api.mjs` | Hosted entry, access checks, APIs, validation, headers and database writes |
| `worker/content.mjs` and `worker/render.mjs` | Initial content, validation schemas and server-rendered page |
| `worker/admin.html`, `worker/studio.js`, `worker/studio.css` | Owner interface and draft preview |
| `public/` | CSS, browser modules, local fonts, portrait and WebGL assets |
| `db/schema.ts` and `drizzle/` | Drizzle definitions, SQL migrations and schema metadata |
| `local/` | Offline adapter and isolated HTTP integration test |
| `portable/` | Prebuilt Worker and dependency license supplied with the ZIP |
| `app/` and `scripts/` | Vinext and Sites build scaffolding. Portfolio requests use the Worker entry. |
| `worker/previous.html` and `worker/archive/` | Earlier design and assets, retained outside the public web root |
| `docs/` | Database guide, 45 security items, tests and operational limits |

## Working on the source

The offline launcher loads the source when dependencies are installed. For a source checkout, run `npm ci`, then `npm test`, `npm audit` and `npm run local`. The ZIP also includes `node local/test.mjs` for an offline smoke test without installed packages. The tests create isolated temporary databases and synthetic messages. For the Sites production build use `npm run build` in the configured project environment. The output lives in `dist/server` and `dist/client`. If you redistribute an updated offline ZIP, regenerate the server bundle and replace `portable/worker.mjs` with the new self-contained `dist/server/index.js`.

The hosted deployment requires Sites-managed identity headers, a D1 binding named `DB`, an R2 binding named `BUCKET`, and a private runtime secret named `PORTFOLIO_OWNER` containing the verified owner account email. Keep this secret out of source control. The platform must strip user-provided identity headers and supply the authenticated identity. The hosted Worker must never be deployed directly behind an untrusted proxy. The checked-in Site ID identifies the original project and grants no access. A different host needs its own verified authentication adapter, storage bindings, TLS and release configuration. Static hosting alone cannot run the editor.

Read [the schema guide](docs/DATABASE.md), [security plan](docs/SECURITY.md) and [verification notes](docs/TESTING.md) before changing database or deployment settings.
