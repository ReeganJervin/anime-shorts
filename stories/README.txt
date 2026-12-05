STORY FILES
===========
One .txt per video, grouped by anime:  stories\<anime>\<video>.txt

Commands (in the project folder, or drag the .txt onto the .bat):
  check-story.bat <story.txt>              check it (script, scene words, platform limits)
  preview.bat     <story.txt>              watch it in the browser
  make-video.bat  <story.txt>              make the video + YouTube + Instagram files
  make-video.bat  <story.txt> --no-video   only remake covers, subtitles and post text

Output: out\<video>\
  <video>.mp4                         the Short (same file for both platforms)
  youtube\    thumbnail.jpg  captions.srt  youtube.txt
  instagram\  cover.jpg  grid-4x5.jpg  caption.txt
  UPLOAD.txt                          click-by-click upload steps

FIELDS
------
  title:        name of the video
  anime:        which anime
  scenes:       the scene code it uses (videos\<scenes>\Video.tsx)
  style:        manga | anime
  voice:        george (default), lewis, michael, adam, fenrir, puck, heart, bella, emma ...
  voice:        (ElevenLabs) eleven jacob | eleven mike | eleven hans | eleven <voice ID>
                jacob = British, dark, melancholic (tragic stories)   mike = British, gritty, brooding
                hans = British, gentle, warm.  Needs ELEVENLABS_API_KEY in .env (uses your ElevenLabs credits).
                Character voices (Anime Pawn Shop): rusty = old raspy shopkeeper (the Owner), jett = young gritty (Jack).
  voice feel:   (ElevenLabs only) calm | emotional (default) | intense
  voice model:  (ElevenLabs only) v4 (default, says names best) | v3 | v2 (the only one with a speed setting)
                Names the voice misreads: add  eleven: word = respelling  to pronunciations.txt
  speed:        1.0 = normal, 1.1 = 10% faster (ElevenLabs: 0.7 to 1.2)
  music:        a mood (tense, action ...) or a track title from the music library, or none.
                A long video can list several ("suspense, tense, action"): the music changes at each chapter.
  handle:       optional; normally set once in channel.txt
  cover:        "word" in line N   the moment used for the thumbnail/cover (lines count from 1)
  cover text:   big text on the cover; *word* = red
  format:       vertical (Shorts and Reels, the default) | wide (a long YouTube video, 1920x1080)
  thumbnail text: (wide videos) big text on the 1280x720 thumbnail, on its left side; *word* = red.
                Choose a cover moment whose characters stand on the right, so the text doesn't cover them.

  script:               (block) one line = one caption line; *word* = keyword caption
                        chapter: Title   (long videos) starts a chapter: a title card, and a timestamp
                        in the description. Start with a hook of 10+ seconds, then at least 3 chapters,
                        each 10+ seconds long (YouTube shows no chapters otherwise; check-story warns).
  youtube title:        max 100 characters
  youtube description:  (block) {handle}, {music credit} and {chapters} (the chapter timestamps,
                        "0:00 Intro" first) are filled in for you
  youtube tags:         comma separated
  instagram caption:    (block)
  instagram hashtags:   space separated, 3-5 works best

THE ENDING OF EVERY VIDEO
Every video ends with "follow for more, comment any anime and we'll make it" (added automatically, not part of the script).
A Short shows it on its own card; a long video says it over the end screen.
To change the words: edit scripts/cta.mjs, then run  npm run cta
To turn it off for one video: add  "cta": false  to videos/<name>/config.json

LONG VIDEOS (format: wide)
  npm run new -- <video> <anime folder> "Anime" --wide   makes a wide story from templates\story-wide.txt.
  Output: the video, youtube\ (thumbnail.jpg 1280x720, captions.srt, youtube.txt with chapters) and
  UPLOAD.txt (with the end-screen and Related-video steps). No Instagram files: long videos are YouTube only.
  The last 20 seconds should be the end screen: { outro: 20, component: EndScreen } in the scenes.
  Example: stories\demos
aruto-long-00-demo.txt

A block runs until the next field. Lines starting with "# " are notes and are ignored
(hashtags like #anime are kept). Write numbers as words ("twenty", not "20").
