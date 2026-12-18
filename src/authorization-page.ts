type AuthorizationStage = "connect" | "exporting" | "invalid" | "failed";

const stages = {
  connect: {
    title: "Your health, in view.",
    description:
      "Bring your Google Health history into a dashboard on your computer. See your sleep, activity, and daily trends in one place.",
    action:
      '<a class="button" href="/auth">Connect Google Health <span aria-hidden="true">→</span></a>',
    detail:
      "Google will ask you to approve read-only access. You choose which permissions to grant.",
  },
  exporting: {
    title: "Connected.<br>Your export is running.",
    description:
      "Authorization is complete. Keep the terminal open while GoHealth downloads your data. You can close this browser tab.",
    action:
      '<div class="command"><span>When the terminal confirms “Export saved”</span><code>goh start<br>goh open</code></div>',
    detail:
      "These commands import your export and open the local dashboard. Sign in with the Grafana credentials you configured.",
  },
  invalid: {
    title: "Let’s connect again.",
    description:
      "This authorization link is invalid or incomplete. Return to your terminal and restart authorization.",
    action:
      '<div class="command"><span>Run in your GoHealth directory</span><code>goh auth</code></div>',
    detail:
      "Stop the previous authorization command first, then use the new link printed in your terminal.",
  },
  failed: {
    title: "Couldn’t finish connecting.",
    description:
      "Authorization or export failed. Check the error in your terminal, then press Ctrl+C to stop the previous command before trying again.",
    action:
      '<div class="command"><span>Restart authorization from your terminal</span><code>goh auth</code></div>',
    detail:
      "Keep your credentials and exported health data private when sharing troubleshooting details.",
  },
} satisfies Record<
  AuthorizationStage,
  {
    title: string;
    description: string;
    action: string;
    detail: string;
  }
>;

// Only fixed copy is rendered here; OAuth parameters and provider errors never enter HTML.
export function authorizationPage(stage: AuthorizationStage): string {
  const content = stages[stage];
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>GoHealth · ${stage === "connect" ? "Connect your data" : "Authorization"}</title>
<style>
:root {
  color-scheme: dark;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #101213;
  color: #eef0ed;
}
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; }
a { color: inherit; }
header, footer { width: min(100% - 64px, 1080px); margin: auto; }
header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 30px 0;
  border-bottom: 1px solid #282c2e;
}
.brand { display: flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 650; letter-spacing: -.5px; }
.brand svg { width: 26px; height: 26px; color: #b9d5bf; }
.local { display: flex; align-items: center; gap: 8px; color: #a0aaa5; font-size: 12px; }
.local::before { content: ""; width: 6px; height: 6px; border-radius: 50%; background: #a6c8ad; }
main { width: min(100% - 48px, 580px); margin: auto; padding: 112px 0 100px; }
h1 { font-size: clamp(34px, 5vw, 48px); line-height: 1.15; letter-spacing: -1.8px; font-weight: 550; margin: 0 0 22px; }
p { color: #aab1ae; font-size: 16px; line-height: 1.75; margin: 0 0 36px; }
.connection { padding: 28px; background: #181b1c; border: 1px solid #303637; border-radius: 14px; }
.button {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 15px 18px;
  background: #dae9dd;
  color: #17241c;
  text-decoration: none;
  border: 1px solid #dae9dd;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 650;
}
.button:hover { background: #eaf3ec; border-color: #eaf3ec; }
.button:focus-visible { outline: 3px solid #a6c8ad; outline-offset: 5px; }
.detail { color: #aab1ae; font-size: 13px; line-height: 1.65; margin: 18px 0 0; }
.privacy { display: flex; gap: 9px; align-items: flex-start; margin: 24px 0 0; color: #929e97; font-size: 12px; }
.privacy svg { width: 15px; height: 15px; flex: none; margin-top: 3px; }
.command span { display: block; font-size: 13px; line-height: 1.6; color: #aab1ae; margin-bottom: 16px; }
code { display: block; font: 15px/1.9 ui-monospace, SFMono-Regular, Consolas, monospace; color: #dae9dd; }
footer { border-top: 1px solid #282c2e; padding: 24px 0; color: #929b96; font-size: 12px; line-height: 1.7; }
@media (max-width: 600px) {
  header, footer { width: calc(100% - 40px); }
  header { padding: 24px 0; }
  main { width: calc(100% - 40px); padding: 64px 0; }
  h1 { letter-spacing: -1.2px; }
  .connection { padding: 20px; }
  .button { padding: 14px; }
  .local { font-size: 11px; }
}
</style></head><body>
<header><span class="brand"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="6"/><path d="M5 12h4l2-5 3 10 2-5h3" stroke-linejoin="round"/></svg>GoHealth</span><span class="local">Local workspace</span></header>
<main><h1>${content.title}</h1><p>${content.description}</p>
<div class="connection">${content.action}<p class="detail">${content.detail}</p></div>
<p class="privacy"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>Your exported data and credentials stay on this computer.</p></main>
<footer>Independent open-source project. For understanding your trends, not medical advice.</footer></body></html>`;
}
