# Browser Driving Discipline

Read-act-read in full, with the failures it prevents. The Claude in Chrome tools work on element refs from `read_page` and `find`; prefer refs to coordinates for every action that matters.

## The algorithm

1. **Read before you act.** Call `read_page` (`filter: "interactive"` for controls, or `ref_id` to scope a section) or `find` immediately before the action, and take the target's `ref` from that call: not from an earlier read, not from a screenshot.
2. **Act on the ref** (`computer` `left_click` with `ref`, `scroll_to`, `form_input`). Fall back to coordinates only when the element has no ref, and then take them from a fresh screenshot at the current scroll position.
3. **Read again after acting**, before deciding it worked: `aria-expanded` and `aria-current`, the focused element, the dialog in the tree, the URL and hash, the text that should have changed.
4. **If nothing changed, start again at step 1.** First confirm the island is hydrated (`references/page-checks.md`); before hydration a React island's button is inert HTML.
5. **Screenshots answer "what does it look like now"**, never "did my action work". Take one after step 3 confirms the state.

## Failures it prevents

- **Acting before hydration.** A click on an island right after load does nothing; the "dead button" was simply not hydrated yet. Islands with `client:visible` hydrate only once scrolled into view.
- **Stale refs after a re-render.** Opening a dialog or switching state re-renders the island; refs from the previous read may point at removed nodes. Read again.
- **Mid-animation evidence.** Reveals and sheets animate (up to 2 s, WEB-01); a screenshot taken mid-transition shows half-faded content and invites a false "missing section" or "overlap" finding. Wait for the transition or confirm with reduced motion.
- **Scroll position lies.** Anchor jumps land under the sticky header unless `scroll-padding-top` is right (WEB-19); confirm the target's `getBoundingClientRect().top` rather than trusting the screenshot crop.
- **Hover-only states.** A hover effect without a focus equivalent fails keyboard users; check both with `hover` and with `key` Tab.

## When a control is really broken

A control that does nothing is a coordinate, hydration or timing problem until proven otherwise. It is a defect only when the read-act-read cycle has been run fresh two or three times, the island is hydrated, and other controls on the same page respond through the same cycle.

## Screenshots as paint and layout evidence

The accessibility tree says what exists, not what is visible: an element can be in the tree with a name and role while it is clipped, covered by the sticky header or the cookie banner, transparent, or off-screen. For any visual, layout or overlap claim, a screenshot (or `zoom` on the region) is the evidence.
