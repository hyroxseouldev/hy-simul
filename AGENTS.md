<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project Rules

- Components must use shadcn/ui as the default UI system.
- Shared/common components must live under `src/components/shared`.
- Any Action, Mutation, or Controller-like logic must be implemented as Server Actions.
- Server Actions must live under `src/action/{domain}`.
- Next.js Pages are treated as Views.
- Prefer Server Components for Pages and top-level views.
- Client Components should be used only where browser state/effects are required, such as live timers.
- The Model/data layer uses Supabase as the persistence layer.
- Guest usage must use Supabase Anonymous Sign-In, not unauthenticated public writes.
- Do not couple UI directly to persistence. Use a domain data/repository boundary.
- Server Action results such as mutation success/failure messages must be surfaced with shadcn/ui Sonner toast notifications instead of inline success/error text.
- Buttons that trigger Server Actions or async mutations must show a loading state while pending.
- Form field hints and client-side validation guidance may remain near the relevant field when it improves usability.
