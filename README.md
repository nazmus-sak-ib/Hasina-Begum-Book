# Hasina-Begum-Book

Static review site prepared from the downloaded, edited HTML. All 2,799 posts retain their original IDs and frozen four-digit numbers. Includes 26 category edits and 10 selections under Sakib's profile. Mother's profile starts unreviewed and unselected.

Open `index.html` for a local trial. For a more representative test, serve this folder with `python -m http.server 8000` and visit http://localhost:8000. Browser storage is specific to the site address and browser; a local trial does not transfer automatically to the published site. Export/import transfers reviews.

## Reviewer workflow

1. Keep the reviewer set to আম্মা. Open a post, read it, and check For the book if desired. Selecting also marks it reviewed. Otherwise mark দেখা হয়েছে after reading.
2. Progress saves automatically in the same browser. Resume returns to the last opened post. Notes and category changes are optional.
3. At the end, press রিভিউ ডাউনলোড and send the JSON file to Sakib. Export occasionally as a backup.
4. Sakib imports the file. It updates only that reviewer's records, preserving the other profile. For repeated imports, newer records win. The owner can filter by either person's selections.

No accounts or server database are used. Profiles are convenience controls, not access restrictions. No selections synchronize automatically between devices. Browser storage errors appear in the status line.

## Publish

Upload the CONTENTS of this folder into a GitHub repository named Hasina-Begum-Book. Do not upload the Facebook archive, the original edited HTML, or the separate video-originals folder.

In repository Settings → Pages, select Deploy from a branch, main, /(root), and Save. The usual address is https://YOUR-USERNAME.github.io/Hasina-Begum-Book/.

All content uploaded here is intended for a publicly accessible static site. No publication has been performed by this preparation step.

Photos are bundled using relative paths. Videos are kept separately in `../Hasina-Begum-Book-video-originals`; video posts remain in the index with an explanatory notice. The original Facebook archive is unchanged. Site media totals about 147 MB, with 1,505 photo files. Uploading with Git is more practical than browser upload for this many files.

Avoid changing post IDs or rebuilding four-digit numbers after reviews begin. Future content should get new IDs and numbers, appended after existing ones. Export review files remain tied to this dataset.
