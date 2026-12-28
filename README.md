# Adithya Bhaskara

Source for [officialadithya.github.io](https://officialadithya.github.io/). From the repository root, run the following commands to preview the site locally with Node.js 18 or newer and Ruby.

```sh
cd _redesign
node build.mjs
```

Open `dist/index.html` in a browser. The paths below are relative to `_redesign/` unless otherwise noted. The build generates `dist/` locally and in GitHub Actions. Keep source assets in `_redesign/assets/` and PDFs in the repository’s `assets/pdf/` directory.

The folder includes 30 HTML pages, seven PDFs, locally hosted fonts and the portrait and campus artwork. The game has its own full-width page, with the same daily selection, vocabulary, reference table, proof dialogs and browser storage keys as the original.

## Settings

Edit the repository’s root `_config.yml` to change the site settings. Both Jekyll and the build in `_redesign/` read that file.

The `redesign` section at the end controls the appearance, navigation and page-specific settings. Both builds use the same local time for the footer, independently of the publication dates.

| To change | Edit |
| --- | --- |
| Name and title | Keep `title: blank` and edit `first_name`, `middle_name` and `last_name`, or enter a title. |
| Lab | Edit the <code>LIDS</code> link and its URL directly in the homepage affiliation line of `build.mjs`. The `redesign.affiliation` setting still controls MIT EECS. |
| Contact and profiles | Use `email`, `contact_note`, `scholar_userid`, `linkedin_username`, `x_username`, `instagram_id` and `bluesky_url`. Use the same handles or IDs as the original. Clear a field to hide its profile link. |
| News preview | Set `announcements.limit` to a number or leave it blank for all items. Set `announcements.enabled` to false to hide the preview. The News archive stays available. |
| Blog | Use `blog_name`, `blog_description`, `display_tags` and `display_categories`. The law blog uses `law_blog_display_tags`, `law_blog_display_categories` and its heading and description in `redesign`. |
| Footer | Edit `footer_text`. Set `last_updated: false` to hide the date. Each build uses the current date in `redesign.footer_timezone` (America/Denver). Leave `redesign.copyright_year` and `redesign.last_updated_date` blank unless you want fixed values. |
| Homepage and menu | Edit `redesign.profile.image`, `redesign.selected_papers`, `redesign.social`, `redesign.navigation` and `redesign.cv_path`. Hide a menu entry by removing its ID. Its URL still works. |
| Appearance | Use `enable_darkmode`, `enable_medium_zoom` and `navbar_fixed` for the reading pages. The font, colors and campus art are under `redesign`. Put images in `assets/` with simple filenames. |
| Google Analytics | Set `enable_google_analytics` to true and supply a GA4 measurement ID in `google_analytics`. Set the switch to false and rebuild to remove the tag. |
| Address and metadata | Use `url`, `baseurl`, `lang`, `description` and `keywords`. Keep `baseurl` empty at the current GitHub Pages root. |

The build uses the Google Analytics settings on all 30 pages, including Voterdle and the election forecast. The tag loads only in a top-level window at the configured site origin (`url`). Opening the files directly, serving them on localhost with the supplied settings, or embedding them in another page sends no analytics. The portable preview uses the same origin check and excludes tracking from the embedded apps. If you change the domain, update `url` and rebuild. After deployment, open the published site and check the Realtime report in the associated GA4 property.

Jekyll builds the individual News pages, the CV route, the feed, sitemap and 404 page. The standalone Node build generates the custom reading pages, game and forecast from the supplied sources. It does not run Jekyll plugins or regenerate posts from the original Markdown. The public blog and archive routes stay fixed so existing links keep working.

From `_redesign/`, use Node.js 18 or later and Ruby 2.6 or later. Ruby reads YAML with its standard library. No package installation is needed for the redesign.

| Command | Result |
| --- | --- |
| `node config.mjs` | Check the YAML and settings used by the redesign. |
| `node build.mjs` | Rebuild the deployable site in `dist/`. |
| `node standalone.mjs` | Rebuild the site and create `Adithya-Bhaskara.html` for offline preview. |

## GitHub Pages

Pushing changes under `_redesign/` or to `_config.yml` on `master` runs **Deploy site**. After Jekyll builds and PurgeCSS runs, the workflow runs `node build.mjs` here and copies `dist/` into `_site/`. The deploy action publishes the result on `gh-pages`. Keep the GitHub Pages source set to the root of that branch.

The main links keep the published paths, including `/blog/index.html`, `/law_blog/index.html`, `/symphonies/` and `/voterdle/`. Archive links keep their year, tag or category paths. GitHub Pages resolves the directory indexes. Do not replace the homepage with the portable single-file preview.

## 2026 election forecast

The November 3 news entry links to `/election-forecast/` on both the homepage and the news archive. No other entry or menu links to the forecast. Its robots directive requests no indexing. Anyone with the URL can view the page and its underlying data.

The source snapshot in `templates/forecast.html` builds to `dist/election-forecast/index.html`. The forecast application and all five data blocks are embedded in the page. The site uses the same theme preference across visits and keeps the original party colors. The forecast's styling is in `templates/forecast.css`. Open the separate page or use the November 3 link in the portable preview. The preview needs a browser with gzip decompression streams.

To replace this snapshot with another self-contained export of the same structure, run `node import-forecast.mjs path/to/export.html`, then `node standalone.mjs` to refresh the portable preview. The existing bundle already contains the November 3 export. For a direct check after GitHub Pages deployment, open `/election-forecast/?view=analysis` and check the post-election analysis, then test the News link.

## Editing

- `content.mjs` holds the text, citations, post metadata, news, courses and rankings. Dates and other wording follow the published site. The homepage count follows `announcements.limit`.
- `articles/` holds the seven post bodies. Each filename matches the URL slug. The two long posts use native MathML. Four articles include a PDF and its existing download link.
- `build.mjs` generates all pages except Voterdle and the election forecast, including both blog indexes and fourteen archives. `bibtex.mjs` marks up the citation without changing the text copied to the clipboard.
- `templates/` contains the source styles, the Voterdle page and the helper for links used when browsing from disk. Edit these templates for changes beyond the settings. `render-assets.mjs` fills in their settings on each build. The main page interactions live in `assets/site.js`.
- The preview embeds the full articles, four inline PDFs and both interactive applications. Ordinary clicks switch between sections in the file. External resources and PDF download links retain their public destinations.

## Credits

The portrait, writing, documents, and Voterdle are from the original site. The supplied election forecast includes the model snapshot and results. See [illustration credits](_redesign/design/illustration.md) for the skyline references. EB Garamond and Inconsolata zi4 are bundled under their SIL Open Font Licenses in `dist/assets/fonts/`. The ink and watercolor panorama has a transparent background. Select it to enlarge it or press Escape to close it.
