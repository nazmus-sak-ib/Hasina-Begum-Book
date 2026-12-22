# Online review setup

Project: `htxziqwzjusvtajqzwbx`.

1. Run `schema.sql` once in this project's SQL Editor. This creates only the review table and its save function. The existing post collection remains on GitHub Pages. Anonymous clients get no database access.
2. Configure two independent random secrets, `MOTHER_REVIEW_TOKEN` and `OWNER_REVIEW_TOKEN`, for the `review-sync` Edge Function. Keep their values outside Git and chat transcripts. The function uses Supabase's built-in server-side service-role environment variable; do not put a service-role key in the website.
3. Deploy `supabase/functions/review-sync/index.ts` with JWT verification disabled for this function. Its own private-token check is mandatory on every non-preflight request; anonymous requests must return 401. With CLI authentication, run `npx supabase functions deploy review-sync --project-ref htxziqwzjusvtajqzwbx --no-verify-jwt` from the website folder.
4. Test rejected anonymous access, separation of the two roles, saving and reading a sample review, pagination, and offline retry. Do not publish until these pass.
5. Publish `sync.js`, the updated `app.js`, and `index.html` through GitHub. Open a private link with `#review=TOKEN` once in each reviewer's browser. The application stores the token locally and removes it from the address bar. Retain the original private links separately if changing phones.

Owner can read both profiles but only write the owner's profile. Mother can read/write only her own profile. Imported reviews remain supported locally. The sync adapter uploads only records with an edit timestamp, so initial unchecked defaults cannot erase an existing remote review. Records merge by their edit timestamps; newer records win. Device clocks should be accurate. Simultaneous editing of the same post resolves to the latest complete record, not a field-by-field merge.

Visible pages poll every 15 seconds, retry after reconnecting, and retain local records on failure. A server round trip confirms the online status; local storage alone never produces an online-success message.

The private links are access credentials. Anyone with a mother's link can edit that review. Keep links in private messages and outside the public repository. To revoke one, replace its server secret and issue a new link. Ordinary public site visitors continue to use browser-only review storage.
