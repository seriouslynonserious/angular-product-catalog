# Angular working agreement

## Before editing
- Read the relevant files and check git status. Preserve existing user changes.
- Describe the next small change and how to verify it. If the user asks for one step, stop after that step.
- Keep changes focused. Avoid new dependencies unless the task requires them.

## Structure
- Follow the project's Angular standalone component conventions and strict TypeScript settings.
- Keep shared data types in models and HTTP calls in typed services.
- Let the parent coordinate shared state. Give child components focused responsibilities and explicit inputs or outputs.
- Use signals for local state and computed values for derived state. Cancel stale requests and clean up observers.
- Keep browser APIs safe for server rendering.

## User experience
- Use semantic HTML, keyboard-accessible controls, helpful image descriptions and responsive layouts.
- Cover loading, empty, success and failure states. Make retries safe and announce important changes to screen readers.

## Verification
- Test behavior that could regress, including failure and recovery. Mock HTTP in unit tests.
- Run `npm test -- --watch=false` and `npm run build` from the project root.
- Check changed interactions in the user's browser. Respect their choice of browser and port.
- Review the diff and new files. Report what changed, which checks passed and what remains unverified.
