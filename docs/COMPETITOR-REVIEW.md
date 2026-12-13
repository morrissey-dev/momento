# Momento: competitor review and product direction

**Research date:** 11 December 2026  
**Scope:** Public product pages and documented feature sets. This is a product-pattern review, not a claim to have inspected private logged-in application code.

## What comparable products do well

### 1. Kudoboard — memory-rich celebrations
- Birthday boards combine photos, videos, GIFs, emojis and personal messages.
- Boards can be delivered digitally, printed, displayed as slideshows and revisited.
- Lesson: a celebration should feel like a collection of memories, not a single static card.
- https://www.kudoboard.com/cards/online-birthday-cards/

### 2. GroupTogether — guided design choices
- Catalogue filters include occasion, style, colour and animated/image formats.
- Design tools support photo/GIF uploads, fonts, stickers, and moving/resizing design elements.
- Lesson: show creators real visual choices, not only abstract layout labels or sliders.
- https://www.grouptogether.com/group-cards/birthday/
- https://www.grouptogether.com/blog/grouptogether-just-got-a-glow-up-unveiling-the-latest-card-design-features/

### 3. Paperless Post — design customisation
- Supports colour, font, layout and sticker customisation.
- Allows uploads of photos, videos and pre-designed artwork.
- Event pages can include photo galleries and other content blocks.
- Lesson: separate the design canvas from content fields while keeping a live preview.
- https://www.paperlesspost.com/features

### 4. Smilebox — photo + music storytelling
- Supports cards, invitations, slideshows and collages.
- Creators combine photos, music and text, then share creations online.
- Lesson: music should support the emotional reveal while remaining optional and user-controlled.
- https://www.smilebox.com/

### 5. Animoto — narrative sequencing
- Its birthday slideshow template uses a memory journey, contrasting text and an evocative music track.
- The wider product promotes photo/video templates and a video editor.
- Lesson: sequence and pacing matter as much as decoration.
- https://animoto.com/video-templates/happy-birthday-slideshow

## Public technology evidence and limits

| Product | Public evidence | Confidence / limitation |
| --- | --- | --- |
| Paperless Post | Engineering job listings describe TypeScript, React, Next.js, GraphQL, Go, PostgreSQL, MongoDB and AWS/Kubernetes. | Company engineering stack, not proof every public/editor surface uses every technology. |
| Animoto | A public website fingerprint reports Next.js, React, Node.js, Sanity, CloudFront and Vercel. | Public-site technologies only; not its private video-rendering pipeline. |
| Kudoboard | A public marketing-site scan reports WordPress, jQuery and Lottie. | Marketing site only; do not infer the authenticated editor stack. |
| Smilebox | A technology profile reports HTML5 and jQuery among its products. | Third-party profile; not a complete or current application architecture. |
| GroupTogether | No sufficiently reliable public source found for its application stack. | Stack intentionally left unspecified rather than guessed. |

Technology references:
- Paperless Post: https://jobs.rre.com/companies/paperless-post/jobs/75358899-software-development-engineer-in-test
- Animoto: https://gridlode.com/site/animoto.com
- Kudoboard: https://publicwww.com/site/kudoboard.com/
- Smilebox: https://www.crunchbase.com/organization/smilebox/tech_details

## Momento repository assessment

The inspected repository uses Next.js App Router 16.3.5, React 19.2.8, TypeScript, Tailwind CSS 4 and Supabase JS 2.117.

The current experience already has a useful three-stage structure:
1. Recipient opening greeting.
2. Personalised poster reveal.
3. Personal note with an optional moving photo filmstrip.

It also supports occasion-specific effects, birthday date details, photo roles, face-free filmstrip selection, and optional consent-based background removal.

The main gaps are not solved by changing the framework:
- The selected colour theme was stored and passed to the reveal component but was not applied to the poster or note.
- Poster placement depended on sliders and three coarse presets; creators could not move the main layers directly on the poster.
- Composition controls were separated from the visual result, making the design process feel technical rather than creative.
- The landing page still presents a generic placeholder preview rather than showing the distinctive experience Momento is meant to create.

## Product decisions

### Implement now
1. Make each existing poster theme visibly affect the poster and personal note.
2. Allow direct drag positioning of the foreground portrait and text on the live poster, with keyboard alternatives and existing sliders retained.
3. Keep the staged recipient experience: opening greeting → poster reveal → personal note.
4. Preserve face-free filmstrip selection as an explicit creator decision; do not claim automatic face detection.
5. Keep transparent-PNG uploads and optional consent-based background removal. A true person cutout cannot be honestly simulated from an ordinary opaque photo.

### Next design iteration
1. Replace abstract layout thumbnails with real poster template previews using the creator's own photos.
2. Add a curated sticker/decorations tray with occasion-specific choices and restrained defaults.
3. Add a recipient-side photo gallery/slideshow with captions and optional music controls.
4. Add poster/keepsake export only after browser rendering is consistent on desktop and mobile.

### Keep the existing stack
Do not rewrite the app because a competitor uses another framework. Next.js, React, TypeScript, Tailwind and Supabase are adequate. Prioritise interaction quality, visual composition, privacy, responsive behaviour and reliable image handling.
