THE ANIME PAWN SHOP (DRAWN IN CODE): MAKING A NEW EPISODE
=========================================================

Every episode is the same rainy stairway, the same shop, the same two characters (Jack and the owner) and the
same 20-line story with its 22 shots. Only the ITEM, the WORDS and the PRICES change. Everything is drawn in
code in src/scenes/pawn-anime: no Blender, no 3D render, no AI art, no credits (only the voice uses ElevenLabs).

1. MAKE THE EPISODE (one command)

     npm run new -- pawn-02-straw-hat one-piece "One Piece" --pawn

   Creates stories\one-piece\pawn-02-straw-hat.txt (the story) and videos\pawn-02-straw-hat\
   (Video.tsx, config.json with the cast voices, episode.json).

2. THE ITEM  (videos\<video>\episode.json, "item")

   A sword, drawn in code. Pick its colours (any CSS colour):
     "item": { "kind": "katana", "saya": "#1b1b22", "tsuka": "#f4f1ea", "wrap": "#6e1f2a",
               "tsuba": "#d6ad55", "fittings": "#d6ad55", "cord": "#b3161c", "blade": "#e2ebf2",
               "tsubaShape": "round" }
       saya = scabbard, tsuka = handle, wrap = handle wrap, tsuba = guard (round | square | flower),
       fittings = the metal caps, cord = the scabbard cord.
     A sword gets the full acting: laid on the counter, the thumb pushes the guard and an inch of steel shows,
     the blade's light crosses the owner's eyes, it slides home with a click.

   Anything else (a hat, a mask, a fruit, a book ...): a picture with a TRANSPARENT background.
     Save it as a PNG in public\art\pawn-shop\items\ (about 1000-1500 px on its longest side), then:
     "item": { "kind": "image", "src": "art/pawn-shop/items/straw-hat.png", "aspect": 1.4 }
       aspect = the picture's width / height (1500 x 1000 -> 1.5). It is laid on the counter, glints in the
       macro shot, turns to a black silhouette in the flashback, and is locked in the glass case.
     Draw it in the same style for the best look: thick dark outline, flat colours, one hard shadow.

   Also in episode.json:
     itemTitle      the name card when the owner names it ("WADO ICHIMONJI")
     itemSubtitle   one small line under it ("ONE OF THE 21 GREAT GRADE BLADES")
     currency       the anime's money sign (One Piece berries: ฿)
     threatWord     the word in line 10 the red slashes land on ("Zoro")

3. THE FLASHBACK  (episode.json "flashback": which ink picture plays over which lines)

     forge   a smith hammering the item on an anvil, sparks on every blow   (good for "made by ...")
     duel    two young fighters with wooden swords; one keeps knocking the other down; a counter climbs to
             "count" over the lines ("count": 2001)                          (good for rivalries, training)
     oath    a lone figure under a huge moon raises the item to the sky      (good for promises, dreams)
     relic   the item alone, turning slowly in a red sun of ink             (fits anything)

   "lines" are script lines counted from 0 (the narrator's first line is 0), so the story's lines 6-9 are 5-8:
     [ { "lines": [5], "panel": "forge" }, { "lines": [6, 7], "panel": "duel", "count": 2001 },
       { "lines": [8], "panel": "oath" } ]

4. THE WORDS AND THE PRICES

   Fill in the 20 script lines in the story file (keep their order, speakers and [pause N] beats: the header
   lists what each line is for). In episode.json set the six prices. "word" is the word in that line the price
   tag slams in on, exactly as written in the script:

     ask (story line 11, Jack)   lowball (12, Owner)   counter (13, Jack)   final_offer (14, Owner)
     last_offer (17, Owner)      deal (18, Jack: the SOLD stamp)

   Write numbers as words in the script ("forty-five"); the tag shows the digits from "amount".

5. THE VOICE

     npm run voice -- pawn-02-straw-hat

   Makes the voice and videos\<video>\timing.json. Every shot is cut on the voice: shots start ON the first word
   of their line, and the silent beats come from the [pause N] lines.

6. WATCH IT, THEN MAKE IT

     preview.bat stories\one-piece\pawn-02-straw-hat.txt         (live preview in the browser)
     make-video.bat stories\one-piece\pawn-02-straw-hat.txt      (the video + covers + post text)

   Rendering takes a few minutes (no overnight 3D render any more).


WHERE THINGS ARE
  src\scenes\pawn-anime\
    PawnAnimeEpisode.tsx  the shot list (STANDARD), every shot, the price tag, the end card, the sound beds
    Owner.tsx / Jack.tsx  the two characters (faces, expressions, lip-sync, hands)
    Shop.tsx              the stairway, the shelves of relics, lanterns, the counter, the door, the glass case
    Items.tsx             the katana and the picture item
    Flashback.tsx         the ink shadow-theatre panels
    fx.tsx                rain, dust, light rays, focus lines, impact frames, the colour grade
  Test bench for the drawings:
    npx remotion still src/index.ts pawn-anime-lab out/lab/owner.png --props="{\"view\":\"owner-faces\"}"
    (views: owner, owner-faces, jack)

CHANGING THE STRUCTURE
  A script with other lines needs a "shots" list in episode.json: rows of [shot, anchor], where anchor "L5" cuts
  on the first word of line 5 and "A5+0.3" cuts 0.3 s after line 5 ends. The shots are the names in KINDS in
  PawnAnimeEpisode.tsx; STANDARD there is the default list.
