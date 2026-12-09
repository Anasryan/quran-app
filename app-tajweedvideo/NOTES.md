# Matn recitation videos under the matn (tajweed lessons)

## What changed
One file: `assets/lesson-N70e26dd4.js` (the shared lesson renderer chunk).

Inside the المتن card, after the matn lines, a «سرد المتن» block now renders one
`youtube-nocookie` iframe per video for that lesson, each with a caption line
(the video's own title — its channel), and one small line at the end:
«الفيديو محتاج إنترنت، ومش بيشتغل أوفلاين.»

Nothing else in the app was touched. No `start`/offset parameters are used, so
each video plays from its own beginning even when it covers more verses than
the lesson.

## Where the mapping lives
`const VIDEOS={...}` at the top of the chunk, keyed by lesson number, one array
per lesson: `[videoId, videoTitle, channel]`. `videos-map.json` in this folder is
the same data plus the research fields (source, duration, uploaded, note).

## Source and verification
The mapping comes from the research CSV (`tajweed-matn-videos-*.csv`, one row per
lesson). Every distinct video id (22) was checked live against YouTube oEmbed:
all 22 return 200 with a title and channel, and those titles/channels are what
the app shows. Lesson numbers and titles were matched one by one against the 31
lesson chunks (31/31 identical), so no video sits under the wrong lesson.

## Lessons with no video
5, 6, 16, 30, 31: no block, no empty space. (30 and 31 have no matn in the data
at all.) Lessons 2 and 24 have two videos each and both are rendered.

## Caveat for deploy
The chunk keeps its hashed filename, so a service worker that already cached the
old chunk will keep serving it until the SW version is bumped. Preview is fine;
the sw.js bump is a separate decision.
