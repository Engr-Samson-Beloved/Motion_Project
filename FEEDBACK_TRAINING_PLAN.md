# Learning from customer revisions

Status: planned, not implemented. A Gemini API request does not retrain the model. Today, drafts and prompts are stored locally and feedback is not converted into training examples.

## Three learning loops

1. **This draft:** Preserve the user's approved scenes, apply a targeted change, and let them compare before and after. This is editing, not model training.
2. **This brand:** Store approved colours, copy, assets, facts, preferred motion and rejected treatments in a private workspace memory. Retrieve those decisions for future projects. This improves the experience immediately without changing a shared model.
3. **Future customers:** With a separate, explicit training opt-in, convert rights-cleared, de-identified revision patterns into a shared dataset. Train or tune a model only after the dataset and evaluation set show a measurable gain over the untuned system.

## Capture the right events

Each generation and revision needs a durable project version, the preceding brief, selected concept, scene plan before and after, requested change, user action (approved, revised, reverted, exported), optional reason, model version, and an asset-rights flag. Do not treat a click or a download alone as proof of quality. Keep private source documents, raw chat, contact details, logos, and product images outside the shared training set unless the customer explicitly permits that specific use.

## Build sequence

1. Add feedback controls beside every draft: **Love this direction**, **Change this scene**, **Start over**, and a short optional reason. Keep the prior draft available.
2. Build an evaluation set from consented examples. Label whether the final story is clear, recognisably on-brand, readable on a phone, factually supported, and faithful to the requested revision. Split by brand, not by draft, so the test set contains businesses the model did not train on.
3. Improve retrieval, sample ranking, prompts, and scene constraints using the feedback. Compare against the current baseline with the same briefs and human reviewers.
4. If those changes plateau, prepare a rights-cleared supervised tuning dataset of brief → approved structured scene plan and revision request → approved revised plan. Review and remove private details before upload. Choose a currently supported tuning service and keep a rollback to the base model.
5. Run a limited A/B pilot. Promote a tuned model only if it improves first-draft usefulness and revision fidelity without increasing invented claims, privacy incidents, cost, or failed renders.

## Gates

- Training permission is separate from consent to store a project or show a branded video. It is off by default and revocable for future dataset inclusion.
- Every training record has provenance, permission scope, retention status, and deletion handling.
- Project and brand memory remain useful even if no one opts in to shared training.
- Retraining is a versioned, scheduled operation with evaluation and rollback, not a live update after every customer edit.

## Success measures

Track first-draft approval, number of revisions to export, percentage of scene-specific edits that leave approved scenes intact, brand fit, factual errors, render completion, and cost per accepted video. Compare by business category and by users with and without uploaded assets.
