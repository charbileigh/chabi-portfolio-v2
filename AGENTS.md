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
- The Navigator demo's model stage posts to the public route `/api/public/navigator` (`src/lib/navigator/model.server.ts`, Lovable AI Gateway SDK); the router model sees only the question plus one user-typed reference and returns a proposal that `proposal.ts` validates before the pure engine runs, model wording is shown only after `grounding.ts` passes it (otherwise the template), and displayed evaluation numbers come from `src/content/navigator-eval.json` written by `scripts/navigator-eval.ts`, so claims always trace to a saved run.
