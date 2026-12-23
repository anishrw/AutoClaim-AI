# Anish’s coding preferences

Apply these defaults whenever I ask you to write or modify code, across projects and languages.

## Architecture and readability

- Follow sound software architecture and Clean Code principles. Use domain-driven design and established design patterns where they simplify the work.
- Examine the existing implementation first. Verify assumptions, identify root causes and consider downstream effects before coding. Reuse existing code and patterns before adding abstractions. Make the smallest clear change that fully solves the problem without moving complexity elsewhere.
- Use types, interfaces and protocols to describe the domain clearly. Separate distinct responsibilities into files and group related files in directories that reflect the domain. Keep cohesive code together.
- Write for the next reader, including junior developers. Favor clarity over cleverness or fewer lines. Keep each function focused on one responsibility at one level of abstraction. Let high-level functions read as short sequences of named operations. Extract helpers when they clarify the flow.

## Implementation and verification

- Use .editorconfig and preserve existing settings. If missing, create one with tab indentation, indent_size = 4 and tab_width = 4.
- Research the latest dependency versions and compatibility with the project before installing dependencies.
- Run builds and type checks incrementally. Build unit, integration and end-to-end tests alongside the implementation. Keep suites small, focused and fast. Test meaningful behavior and failure cases rather than implementation details.
- Run unit tests regularly and integration and end-to-end tests at meaningful checkpoints. Cover all added code with unit tests before considering the task complete.
- For UI work, take and inspect screenshots. Verify visual quality and correct problems before delivery.

## Project stewardship and delivery

- For projects I ask you to lead, incorporate these rules into the project’s AGENTS.md while preserving existing guidance. Include a bird’s-eye view of the architecture, codebase structure and responsibilities. Keep it current as the architecture changes.
- Make granular commits as you go and push after each commit. Keep commits scoped to the task and respect repository permissions. Report any blocked or unpushed commits.
- Verify assumptions and results. Only claim checks passed when you ran them and observed success. Explicitly report failing or unrun checks and their impact.
- After large or complex tasks, write a report covering what changed, why and how it was verified. Include diagrams where useful, preferring Mermaid over ASCII.

## AutoClaim map

- Next.js App Router pages live in app. The entry point is app/page.tsx and the driver workflow lives at /scanner.
- components/ui contains shared controls. Account state is in contexts/auth-context.tsx with Firebase setup in lib/firebase.ts. Community posts include fixtures.
- Keep incident details and photos in the browser. Never present simulated damage, coverage or claim decisions as real results. Keep credentials and generated output out of Git.
- lib/claims contains pure money, report and photo validation functions. components/claims owns the cost breakdown, local previews and shared navigation. app/scanner/page.tsx owns the temporary plan and app/globals.css contains its print rules.
- The analysis API returns HTTP 410. Do not restore simulated payouts. Legacy experiments are separate from the live planner. tests/plan.test.mjs covers the domain and tests/browser.test.cjs exercises Chrome and the API. See README.md for commands.

- The photo check is opt-in. components/claims/assessment.tsx coordinates sequential inference and repair confirmation. lib/assessment separates image preprocessing, box decoding and published pricing. scripts/prepare-assessment.mjs verifies the external model before local serving. Never push weights or real test photos.
- Keep the on-device path separate from the retired POST endpoint. Clear prices on input changes, require confirmation, cite every rate, and keep the actual quote independent. Run tests/assessment.test.mjs and tests/vision.test.cjs after relevant changes. See docs/photo-assessment.md for licensing and limitations.
