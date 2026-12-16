# Yifeng Yvonne Yuan — Playground

Source code for Yifeng Yvonne Yuan's portfolio of audio research, engineering, sound art, and composition. It contains 25 content pages and 7 redirects for unused Wix template/blank routes.

The public website is **https://yvonneyuansplayground.com/**, hosted on **GitHub Pages**. Namecheap manages the domain's DNS. DNS cutover, both HTTPS certificates, and GitHub's Enforce HTTPS setting were verified on November 5, 2026. The original Wix website and `yvonneyuanmusic.com` have not been redirected or removed.

This GitHub repository preserves the site's source and existing Git history. The **Publish website** workflow builds and checks the site, then deploys it to GitHub Pages whenever a commit is pushed to `main`. It can also be run manually from the Actions tab.

## Editing and version control

Git records versions of these files locally. GitHub stores the source at https://github.com/yvonneQAQ/yvonne-playground, and GitHub Pages serves the generated website. The previous Sites deployment is retained as an older copy; current updates are published from this GitHub repository.

For a quick update without Codex or Terminal, open a content JSON file on GitHub, click the pencil, edit it, and choose **Commit changes** on `main`. Check the **Publish website** run at https://github.com/yvonneQAQ/yvonne-playground/actions. A successful deployment publishes the rebuilt website; a failed check leaves the last successful publication in place.

For routine content updates, edit `content.json`, `works.json`, or `pages.json`, then run these commands from this directory:

```bash
python3 build.py
python3 scripts/verify_site.py
python3 -m http.server 8765 --directory dist
```

Open http://localhost:8765/ to preview the generated site. Stop the preview with Ctrl+C.

After reviewing an edit, save it to Git and upload it to GitHub:

```bash
git status
git add content.json dist/
git commit -m "Update events"
git push github main
```

The `git add` example is for an Events update. For other changes, include the content/template files actually edited and their generated `dist/` output. The GitHub remote is named `github`. A push to `main` starts the GitHub Pages publishing workflow.

You can also edit JSON content directly on GitHub and commit it there; the workflow rebuilds HTML from that source automatically. Before working locally again, pull those changes with `git pull --ff-only github main`.

The deployment workflow uses GitHub's built-in token and requires no personal tokens or hosting credentials in the repository. The build supports both the `/yvonne-playground` GitHub project URL and the custom domain root; `actions/configure-pages` supplies the appropriate base path.

## Files

- `content.json`: homepage text, event entries, contact information, and links.
- `works.json`: the contemporary music, multimedia, and film/dance catalogue.
- `pages.json`: editable work descriptions, credits, poems, media URLs, and old-route redirects.
- `asset-manifest.json`: local static files with original source URLs and sizes.
- `homepage.template.html`, `about.template.html`, `works.template.html`, and `work.template.html`: page structures.
- `poetry.template.html`: the reading layout for the original Chinese poems.
- `navigation.template.html` and `footer.template.html`: shared navigation and footer.
- `dist/styles.css`: desktop and mobile layout.
- `dist/site.js`: mobile menu behavior.
- `dist/assets/`: locally stored photos, score images, score PDF, resume, audio recording, and compressed film reel. Third-party YouTube, Vimeo, and Bandcamp players remain on those services.
- `.github/workflows/deploy-pages.yml`: automatic build, link checks, and GitHub Pages deployment.
- `scripts/verify_site.py`: checks generated pages, local files, internal anchors, and production metadata before deployment.
- `portfolio.json` and `portfolio.template.html`: the Selected Works portal. Project Zi uses the replacement `zi.mov` supplied on November 24, 2026, exported as `project-zi-2024-v2.mp4` (960 × 540, 2:04) with its original AAC audio and a new poster. The previous video and poster were replaced.
- `.openai/hosting.json`: retained identity for the previous Sites host; GitHub Pages does not use it and it contains no deployment credentials.

Run `python3 build.py` after changing the content or template. The output is a standalone static site in `dist/`; it needs no database, framework, package install, or server-side code. Edit templates and JSON rather than the generated HTML. Styles, JavaScript, and media remain tracked in `dist/`. The build also generates `robots.txt`, `sitemap.xml`, and production canonical URLs.

## Tech entrance

The homepage has a Music / Tech switch. Music keeps the existing homepage and all existing music routes. `/tech/` is a separate development and research landing page with the existing engineering projects, GitHub, résumé, and contact links. Edit `tech.template.html` for this page and `dist/tech.css` for its styles and the entrance switch. The shared music navigation, page templates, and stylesheet are unchanged.

Tech follows the music application portfolio’s exhibition format: compact header, project jump links, large project images, and captions and links beneath each image. It reuses `dist/portfolio.css` unchanged, with a silver brushed-metal background and dark text scoped to `.tech-page` in `dist/tech.css`. Its stylesheet URLs include content hashes. The music portfolio retains its black background.

## Application portfolio

The `/portfolio/` page is the application portfolio, separate from the existing Selected Works portal. Edit `application-portfolio.json` to add or reorder works; `application-portfolio.template.html` controls its introduction and layout. Both pages share the portfolio renderer in `build.py`.

The application portfolio has a dedicated exhibition layout, rendered by `exhibition_work()` with `dist/portfolio.css` and `dist/portfolio.js`. It uses an all-black background, compact neutral typography, and large video players. The owner prefers the video to dominate the page, with titles, original excerpts, and recording details presented as small captions. The existing site and Selected Works retain their layouts. With JavaScript, recordings use playback, seek, volume, and fullscreen controls in a separate row below the picture, avoiding the native hover gradient. Native controls remain available when JavaScript is disabled. Recordings never autoplay; starting one pauses another playing recording. Fullscreen includes both the picture and its controls. The portfolio script and stylesheet URLs include content hashes to refresh browser caches. Mobile navigation remains available without JavaScript. Shelter and Typewriter posters are stills from 5:05 and 10:40 respectively in the supplied videos. Both use timestamped poster filenames so browsers load the updated frames.

The owner chose this listening order: I Saw a Butterfly Nestled in a Bell, Ephemeral Bloom, We are too tired, like two sinking suns, The World is My Shelter, and I wrote you a letter. The jump links and work sections follow the same order.

SPEKANA follows those five recordings as the final application portfolio entry. Its existing interface screenshot links to the interactive poster, with separate links to listening examples, the project page, and source code. Its description is a verbatim excerpt from the composer's SPEKANA page. The shared portfolio renderer supports an image preview in addition to video and embedded players.

Application portfolio descriptions use the composer's own wording. Butterfly, Ephemeral Bloom, We are too tired, and Shelter use contiguous verbatim excerpts from their existing programme notes, with the work-page path recorded in `description_source`. Preserve the original wording rather than generating or paraphrasing introductions. Typewriter / I wrote you a letter uses a verbatim passage from the composer’s performer notes on page 3 of its score: the direction comparing a piano gesture to smudging wet ink. Its score PDF is recorded in `description_source`. Do not substitute a reviewer's words for the composer's own text.

Ephemeral Bloom’s owner-supplied score video is served from `dist/assets/portfolio/ephemeral-bloom-score-video.mp4` with native playback controls, fullscreen support and no autoplay. The supplied file was 1920 × 1080 despite its 4K filename. At the owner's request, the web video uses a black background outside the white score pages, with light titles and credits. The page regions, frame timing, and original AAC audio stream are preserved; only the picture is re-encoded. The owner's original file remains unchanged. The MP4 index is at the beginning for web playback, and the video URL has a version query to refresh browser caches. The page labels the score video as a preview and links to the existing Bandcamp recording and programme note/score excerpts. Its poster is a still from 6:46 of the black-background version, using a timestamped filename to refresh browser caches.

The application portfolio also includes I Saw a Butterfly Nestled in a Bell, using the owner-supplied `Mixed_ThisWasNeverStill_1.mp4`. Its visible title identifies the work and the year 2023. The video and audio streams are preserved, with a web-friendly MP4 index and a still-frame poster.

The application portfolio includes a 6:29 edited performance excerpt of We are too tired, like two sinking suns from Oracle Egg. The supplied export contained a long black, silent tail after the ending fade; the website uses a trimmed H.264 version while preserving the audio stream. The owner’s original file remains unchanged. Credits and the full-performance link accompany the excerpt. Its poster is a still from 3:03 of this edited excerpt, using a timestamped filename to refresh browser caches.

The portfolio includes I wrote you a letter. (a letter is what I wrote to you.), commissioned and performed by House on Fire. The owner-supplied `Mixed_ThisWasNeverStill_2.mp4` is presented in full at 11:43, with a 720p H.264 web copy, the original AAC stereo audio stream, and a still-frame poster. The original file remains unchanged. The existing work title is retained, and the video identifies its instrumentation as two pianists, a typist, and electronics.

The portfolio includes The World is My Shelter, commissioned and performed by guitarist Klondike Steadman. The supplied `shelter.mp4` is presented in full at 9:18 as a 720p H.264 video with its original AAC stereo audio stream. At the owner's request, the unrelated Project Zi footer at the end is removed from the web copy, with localized interpolation over the footer region from 555.75 seconds onward; the original ending fade and full audio remain. The supplied original is unchanged.

## Portfolio score PDFs

The application portfolio links to complete scores for Ephemeral Bloom (45 pages), The World is My Shelter (13 pages), and I write you a letter (19 pages), stored in `dist/assets/portfolio/scores/`. These are unchanged copies of the composer’s unmasked originals. Use unmasked originals for public score links.

We are too tired links to the owner-approved 26-page full score in `we-are-too-tired-full-score.pdf`: a title page and programme note followed by movements I-V and the Electronic Interlude. Movement IV uses the September 2026 residency revision. The PDF is an unchanged copy of the owner's latest supplied version, with biographies omitted. The previous 22-page III-V excerpt remains available at its existing URL for older links. A newer Sibelius source exists but was not exported in this update. No score PDF has been located for Butterfly.

## Current migration boundary

The `/selected-works/` portal presents four works for composition and media review: Project Zi, the official Gu Shi trailer, Ephemeral Bloom, and I wrote you a letter. Content and recording links are maintained in `portfolio.json`; `portfolio.template.html` supplies the layout. Project Zi uses the owner's supplied 2024 campaign video, served locally as a 720p H.264 MP4 with its original AAC audio stream copied without re-encoding. The supplied picture includes its existing reference label and timecode. The other recordings remain embedded from YouTube and Bandcamp, with separate links to each recording and the existing score excerpts where available.

The homepage, About page, Events, Contact, Works catalogue, all authored published work/poetry pages found in the Wix sitemap, and responsive navigation are implemented. Audio Tools opens the engineering portfolio, with case studies for SPEKANA, the Affective Envelope Follower, and the Glitch Voice RAVE prototype, plus a link to the Field Poetry demo. The category links jump to the corresponding section of Works.

Existing authored URL paths are retained, including older Field Poetry and Typist variants, the film reel, text scores, and the family recording. The unused `/poetry` template and its three placeholder detail pages redirect to `/mypoetry/`; `/blank-2`, `/blank-3`, and `/s-projects-basic` redirect to Works. Original public source snapshots and original-size assets are backed up outside the deployed project in `../../tmp/wix-migration-2026-11-04/`.

There are no runtime links, images, audio, video, or iframe dependencies on Wix, Wix Static, filesusr, or Parastorage. External music/video platforms and the original Google Drive patch/documentation link remain external. The 53 MB original film reel is preserved in the source backup; the website serves a 720p H.264/AAC copy (about 12 MB) with playback controls and no autoplay.

The owner confirmed two corrections during migration: The World Is My Shelter is performed by guitarist Klondike Steadman; 10000 Waves is for 28 performers. The incorrect letter-to-guitar link is replaced by `/i-wrote-you-a-letter/`, using the owner's supplied YouTube recording `APUgi03JEpY`. The owner changed that video's visibility to Public; this workflow did not alter YouTube account settings.

Works that had no detail page on the original list remain text-only entries. New material has not been invented for those works. The existing 22-event archive is unchanged by this migration.

The owner confirmed that Evil Kid’s Monologue has no video or work description available; it remains a title-only entry in Multimedia. The other five Multimedia works have independent pages. Memory includes its performance video, Bandcamp recording, local photo, and the original Google Drive Max patch/documentation link. Recording fallback links use canonical platform URLs, and Memory's patch link follows the description.

Poetry uses five separate sections matching the original page's larger breaks. Its three existing titled pieces retain their title/date lines; the two untitled pieces retain their opening lines as verse. Original words, punctuation, dates, line order, and stanza breaks are preserved. The reading layout uses local Chinese serif fonts, extra space between poems, and a hanging indent when a long authored line wraps on narrow screens. Poetry navigation points to `/mypoetry/` and marks that page as current. Text scores and the family recording remain available at their existing separate URLs.

## Source content to review later

- The Typist detail page says January 19, 2025; the homepage event says January 18. Original wording is retained pending the owner's correction.
- Shelter's supplied video title card says 2024, while the existing catalogue and work page say 2025. The application portfolio omits its year pending clarification; the existing pages are unchanged.
- Memory's detail page says June 1, 2023; the homepage MAT event says June 9. These may refer to different events; neither was silently changed.
- Film/dance project years follow the original page. IMDb lists Sound of Fire as a 2025 release and A Mermaid in a Summer's Night as a 2024 release; the portfolio's existing creation/project years (2024 and 2021) are retained. Sound of Fire's title now follows IMDb. The additional festival events researched separately have not been added.

## Film links

The owner supplied IMDb profile `nm14342387`. Its three Composer credits were verified: Gu Shi `tt44933953`, Sound of Fire `tt38525789`, and A Mermaid in a Summer's Night `tt24510892`. Film titles link to their IMDb pages, with the existing Mermaid trailer retained as a secondary link. Mark and Time to Dream retain their original dance/project links. Film and Dance also links to the full IMDb profile.

The visual direction intentionally follows the current site: a white background, purple two-line title, widely spaced left navigation, a large performance photo, and the existing event archive. Content is copied from the owner's public website for this first comparison, including existing date wording and spelling.

## Hosting configuration and cutover

GitHub repository Settings → Pages must use **GitHub Actions** as the publishing source. Configure `yvonneyuansplayground.com` as the custom domain there before changing DNS. At Namecheap, the apex uses GitHub Pages' four A records and `www` is a CNAME to `yvonneqaq.github.io` (without the repository name). Use the current addresses in GitHub's custom-domain documentation, then verify HTTPS and enable **Enforce HTTPS** once GitHub's certificate is ready.

The previous Sites deployment remains available as an older copy. Domain registration is separate from website hosting. The old Wix domain's permanent redirect and any Wix plan changes are separate follow-up work.

## Oracle Egg performance page

The page at /portfolio/we-are-too-tired/ is built from sinking-suns.template.html. Keep the black background and the standard video controls from /portfolio/. The four stills go to timestamps in the film. They sit on the left on wide screens and in a row below the text on narrow screens. The tools and bow share one row. The pillow and stage share another, staggered in the opposite direction. The glove stays on its own row. The page brightens the fabric in the paired photographs with CSS. The video, glove illustration and full-size photographs have no CSS color filters. The type scale for this page is in dist/sinking-suns.css and is separate from the labels on the glove. The page reuses portfolio.css and portfolio.js as well as the portfolio entry’s film, poster, full performance URL and score. Time links refer to the 6:29 edit. The glove diagram uses glove-study-soft.png, a retouched illustration with a black background, soft white gauze and no bracelet. Label positions in the template and CSS are relative to its 1536 × 1024 canvas. The photograph link opens the original view. The Movement I clip is from 02:02 in the full Oracle Egg recording. Web copies of the four photos and the stage still are in dist/assets/portfolio/sinking-suns/. Page-specific photo and listening behavior is in dist/sinking-suns.js.
