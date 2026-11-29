# Creative intelligence and audio build plan

This plan extends [PRODUCT_PLAN.md](PRODUCT_PLAN.md). It improves video quality through private brand knowledge, a curated motion vocabulary, and optional sound. Training a shared model on customer material is not required for the first release.

## Milestone 1 — Brand understanding

Store each brand's approved name, colours, typefaces, audience, tone, product facts, prohibited claims, call to action, and contact destination. Extract proposed rules from uploaded documents, but show them for correction before use. Record where each factual claim came from. A customer can delete a rule or an entire brand memory. A business with no assets can still start with a name and short description.

**Done when:** Two projects for the same brand reuse approved rules; a correction in the brand card changes future drafts; two brands under one account never share facts or assets.

## Milestone 2 — Creative reference library

Curate scene patterns we own or have permission to reuse. Tag each pattern by business goal, visual metaphor, motion pace, asset requirements, format, and ending. Make the AI propose two or three visibly different concepts from those patterns. Keep uploaded customer work private; if a customer explicitly submits a design for remixing, publish only a separate cleaned sample with approved generic copy and assets.

**Done when:** Reviewers can distinguish the concepts from their first frames and story arcs, and a no-photo business receives a relevant symbolic visual idea rather than generic text cards.

## Milestone 3 — Visual quality checks and feedback

Check frame legibility, contrast, safe text areas, missing assets, unsupported claims, and consistency between preview and export. Ask for simple feedback after a draft: liked the direction, useful but needs changes, or start over. Store the reason with the project and use it to rank future choices for that brand. Test the checks against real small-business briefs before using them to block export.

**Done when:** No sampled pilot export contains invented contact details or unsupported claims; reviewers can read the main message and final action on a phone; targeted revisions preserve approved scenes.

## Milestone 4 — Optional narration and sound

Keep silent video as the default for short social promos. After the user approves the script, offer a voice choice and preview. A server endpoint calls ElevenLabs with a project key; the browser never receives that key. Save generated audio as a versioned project asset, align scene timing and captions to the spoken duration, and let the user regenerate or remove narration. Add licensed music and basic sound effects only with clear volume controls and usage rights.

**Done when:** A voiced video has synchronized captions and scenes, a silent version remains available, and audio changes create a new draft without altering approved copy.

## Data policy

Use customer documents and feedback as private retrieval context for that customer's workspace. Do not scrape brand websites or train a shared model on customer uploads by default. A future shared training program would require a separate, explicit opt-in and a review of rights and data handling.
