import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy & cookie choices · Chabi Seopa" },
    { name: "description", content: "How this portfolio uses necessary storage and optional analytics, and how to change your choices." },
    { property: "og:title", content: "Privacy & cookie choices · Chabi Seopa" },
    { property: "og:description", content: "Understand and control optional analytics on Chabi’s portfolio." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: PrivacyPage,
});

function PrivacyPage() {
  return <main className="section-shell mx-auto max-w-3xl py-16">
    <Link to="/" className="text-sm text-primary underline underline-offset-4">Back to portfolio</Link>
    <p className="eyebrow mt-10">Privacy & preferences</p>
    <h1 className="mt-3 text-4xl font-medium">Your choices matter.</h1>
    <div className="mt-8 space-y-8 text-muted-foreground leading-relaxed">
      <section><h2 className="mb-3 text-xl font-medium text-foreground">Necessary storage</h2><p>Hosting uses a strictly necessary cookie. The site also remembers your colour preference and cookie choice on this browser. Navigator sign-in, if you use it, needs session storage to keep you signed in. These features are not switched off by denying optional analytics.</p></section>
      <section><h2 className="mb-3 text-xl font-medium text-foreground">Optional analytics</h2><p>Lovable counts visits without identifying you. Accepting analytics also allows measurement of clicks to help improve navigation and the portfolio experience. Denying leaves optional click measurement off; basic visit counting continues.</p></section>
      <section><h2 className="mb-3 text-xl font-medium text-foreground">Change your choice</h2><p>Use Cookie settings at the bottom of any page to accept or deny optional analytics at any time. Acceptances are remembered for one year; refusals for 183 days before asking again. Your browser’s Global Privacy Control signal overrides acceptance and keeps optional analytics off. If browser storage is unavailable, the choice applies to the current page session.</p></section>
      <section><h2 className="mb-3 text-xl font-medium text-foreground">Features you choose to use</h2><p>Cookie choices do not stop requests you initiate, such as asking the portfolio guide a question, signing in to Navigator, or submitting an invited usability-study task. Navigator uses fictional demonstration records and keeps its activity log separate from optional website analytics.</p></section>
    </div>
  </main>;
}