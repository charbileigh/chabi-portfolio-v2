<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Cookie choices use src/lib/consent.ts and the first head consent-defaults script; optional tracking reads canTrack and consent-change notifications so refusals are enforced, not merely displayed.

- Portfolio copy and facts live in `src/content/` (portfolio.ts, recruiter.ts, guide-topics.ts); components render from there and the AI guide's fact sheet is built from the same modules, so edit facts in one place only.
- The "Ask me" AI guide streams from the public server route `/api/public/ask` (handler in `src/lib/ai/ask.server.ts`); it validates and caps input because the route is unauthenticated, and answers only from the generated fact sheet.
- Scroll-reveal hides content only after JS adds `reveal-ready` to `<html>`, so pages stay readable without JS or with reduced motion.
- The CV is an HTML route (`/cv`) printed to PDF by the browser; print-only tweaks use the `no-print` class and `print:` variants.
- Project search and category matching use the browser-safe helper in the portfolio content module so discovery logic is independently testable.
- Project previews use CDN asset pointers and a separate presentation mapping; preserve screenshot aspect ratios without cropping and identify live captures, source-rendered artwork and repository previews accurately in alt text.
- Welcome state lives in a root provider so dismissal survives page navigation; initial homepage visits start open during SSR/hydration with the portfolio hidden and inert, while entry from another route skips automatic welcome.
- Colour mode is shared through a root provider, stored as a browser preference after hydration, and applied using semantic CSS tokens; printed CVs use a light palette regardless of screen mode.
- Map the legacy serif token and project label utilities to the shared sans-serif family so existing headings, welcome text, and project descriptions remain typographically consistent.
- Case-study system diagrams use SVG with react-zoom-pan-pinch and a text equivalent; source-grounded design content lives in src/content/project-systems.ts so diagrams remain readable and reusable.
- Case-study BPMN views and unimplemented AI proposals live in src/content/project-processes.ts and feed both the pages and guide facts; SVG process views use standard BPMN shapes with zoom and text equivalents to keep notation and evidence distinct.
- Case studies share the CaseStudyDetails expandable-section primitive; implementation evidence lives in src/content/project-systems.ts, while independent scenario content lives in its own src/content module and also feeds the guide facts, keeping proposed design separate from delivered work.
- Navigator routing memory is separate from chat history: retain only the last successful service lookup and clear it on ambiguous references or session/mode/conversation changes, preventing silent wrong-service selection. The model proposes validated read-only calls and selects an answer format; code inserts authorised facts after checking the requested field. Historical evaluation JSON stays immutable; revised sequence checks use shared memory for both routers and separate versioned reports.
- Navigator audit entries are written only by server code through the AuditStore interface, which derives tenant and user from the session and recomputes the decision it records. Signed-in requests use auth-protected server functions: user from the verified token, tenant and role from a server-created immutable membership; account reads run as the caller so row-level security enforces the tenant, and account ids are never selectable from the browser.
- Public Navigator evaluation figures come only from immutable reports; live monitoring is an explicit signed-in operator read of at most 50 recent tenant-scoped audit entries through the existing caller-RLS boundary, never public or cached. Server decision latency excludes transport/storage; unmeasured values and billing costs stay unknown.
- Navigator usability-study results are saved only by server code for a valid invitation code (tables have no browser access; the server decides participant, position and correctness); the case study reads a snapshot file written by scripts/navigator-study-report.ts, which excludes the pilot, so published findings never include unreviewed live data, and projections stay separate from measured figures. The manual console and assistant share src/lib/navigator/catalogue.ts so all approaches read identical records.
