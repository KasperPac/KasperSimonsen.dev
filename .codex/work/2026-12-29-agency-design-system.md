---
at: 2026-12-29
agent: claude (Claude Code)
where: KasperSimonsen.dev
pending_reconciliation: true
---

## Agency pages take their look from the KS Agency design system

- What: The agency pages use the colours, type, corners and logo files of `ks-design-system` 1.1.0, installed from GitHub and pinned to a commit. `AGENTS.md` points all agency work at it. Layout and copy are unchanged. `docs/agency-preview.md` lists what still differs.
- Actioned by: Claude, at Kasper's request, 29 Dec 2026.
- Tracking: No KSDEV code. The monday board wasn't reachable from this session and wasn't updated.
- Branch: agent/agency-design-system.
- Verification: The Vercel preview build passed, with its TypeScript and model checks. Looked at in a browser at desktop and phone widths. Not run: `npm test` and Playwright.
- Open: Pull requests 7 and 8 were open when this was written, and both touch `agency.css`.
- Hero timing, 29 Dec 2026, at Kasper's request ("speed up the time for each of the hero elements"; the figures are Claude's): each answer stays 3.2s (was 4.6s), a letter takes 20ms (was 30ms), the devices settle about a third faster, and the scroll through the agent example is 340vh (was 450vh). Reduced motion is unchanged.
- Hero background, 29 Dec 2026: Kasper picked “White, plain headline” from four versions. The hero and header went from yellow to white, with yellow behind the changing answer. The design system changed first (1.1.0).
