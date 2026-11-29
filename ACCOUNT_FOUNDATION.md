# Accounts, brands, projects, and drafts

## Customer flow

1. A visitor may browse video examples without an account.
2. On the first attempt to save across devices, sign in with email. A returning customer lands on **My projects**; a new customer chooses a brand name and starts a first project. Do not gate browsing behind sign-in.
3. **My projects** lists brands first, then projects inside the selected brand. A person managing several businesses can switch brands without mixing their assets or instructions.
4. A project owns one chosen video idea, conversation, source brief, assets, and ordered draft versions. Each AI revision adds a new draft. The latest successful draft opens by default; older versions remain restorable.
5. The open session auto-saves while the person works. Refresh restores the open project and unsent brief. A generation request interrupted by closing the tab stops, then the brief can be retried.
6. **Download video** exports a finished file. It is separate from saving a project draft.

## Current checkpoint

The `/projects` page now shows local drafts grouped by brand. Studio restores a working session and auto-saves successful AI revisions on the same device. The `supabase/migrations` schema defines owner-protected brand workspaces, projects, and immutable draft versions. No hosted account has been connected; the app must not claim cloud sync yet.

## Connection work

- Create a Supabase project and provide its project URL and publishable key. The service role key must stay server-side and is not needed in the browser.
- Apply and verify the migration. Test that one signed-in user cannot read or write another user's brands, projects, or drafts.
- Add email sign-in and session refresh; keep the product library public. Send returning users to their project home.
- Move draft source and scene plans to the protected tables. Put images and documents in a private storage bucket with matching ownership policies. Migrate existing IndexedDB drafts only after asking the signed-in user which brand they belong to.
- Show sync state: saving, saved, offline, and retry required. Never clear local recovery until the cloud copy is confirmed.
- Keep project versions and brand profile history separate. A brand change may affect new drafts but must not silently rewrite an approved old draft.

## Success checks

- One person can create two brands with distinct assets and reopen both projects on another device.
- A refresh during editing restores the unsent message and last successful video.
- A failed cloud save keeps a local recovery copy and clearly shows that it has not synced.
- A revision creates a new draft; opening an older draft does not overwrite the latest one.
- A signed-in account cannot access another account's data by changing an ID in a request.
