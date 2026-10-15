# Silver Muse blog

Edit `silver-muse.json` to add or update posts. Rebuild and deploy to publish.
The page, original post permalinks, monthly archives and share links are generated
from this file. No database or blog API is needed.

Add an entry to `posts`:

```json
{
  "slug": "a-new-story",
  "title": "A new story",
  "date": "2026-10-13",
  "image": "/images/silver-muse/a-new-story.jpg",
  "imageAlt": "A description of the photograph",
  "subtitle": "An optional introduction",
  "body": [
    "The first paragraph.",
    "The second paragraph."
  ]
}
```

- `slug`: unique URL segment, using lowercase letters, numbers and hyphens.
- `date`: `YYYY-MM-DD`; posts automatically sort newest first.
- `image`: put the file in `vite-project/public/images/silver-muse/` and use its
  `/images/silver-muse/...` URL. Images are served from your own domain.
- `imageAlt`: optional accessible description; falls back to the title.
- `subtitle`: optional; omit the field if unnecessary.
- `body`: an array of plain-text paragraphs, or one string with `\n\n` between
  paragraphs. Use `[]` for image-only posts. Text is escaped by React, not rendered
  as HTML.

Existing posts also use optional `layout` (`image-above`, `image-left`, or
`image-below`), `inset`, and `imageWidth` to reproduce the reference formatting.
New posts need none of these fields. `image-above` is the default.

The six initial posts, banner and seven other images were migrated from
https://www.stoicspirits.com.au/silver-muse. Downloaded image files are unchanged.
The existing application navigation is shared with the rest of the storefront.
Facebook, X, Pinterest, WhatsApp, email and copy-link controls share an individual
post on the current hostname. They do not publish anything without the visitor's
action. This blog has no comment submission service.
