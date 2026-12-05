THE ANIME PAWN SHOP (DRAWN IN CODE): MAKING A NEW EPISODE
=========================================================

Every episode is the same rainy stairway, the same shop, the same two characters (Jack and the owner) and the
same 20-line story with its shots. Everything is drawn in code in src/scenes/pawn-anime: no Blender, no 3D render,
no AI art, no credits (only the voice uses ElevenLabs).

It works just like regular stories (see stories/README.txt), but the series has its own folder whatever anime the
item comes from: stories in stories\anime-pawn-shop\, outputs in out\anime-pawn-shop\<slug>\.
  Episode 1  pawn-01-sandai-kitetsu   Sandai Kitetsu, The Cursed Sword
  Episode 2  pawn-02-wado-ichimonji   The Sword Worth More Than Gold
  Episode 3  pawn-03-usopp-kabuto     The Slingshot of God Usopp

THE VOICES (the same in every episode)
  Owner = eleven rusty, emotional, tempo 1.15    Rusty Malone: old, deep, raspy shopkeeper
  Jack  = eleven jett, emotional, tempo 1.15     Jett: young, gritty, cocky
  Both act slowly on their own, so "tempo 1.15" plays each finished clip 15% faster (pitch kept, the [pause N]
  beats unchanged). Auditions: voice-samples\pawn\.

1. MAKE THE EPISODE (one command)

     npm run new -- pawn-04-straw-hat one-piece "One Piece" --pawn

   Creates stories\anime-pawn-shop\pawn-04-straw-hat.txt (the story + item + flashback + prices; anime: One Piece)
   and videos\pawn-04-straw-hat\ (Video.tsx, config.json, episode.json).

2. EDIT THE STORY FILE (stories\anime-pawn-shop\<slug>.txt)

   Everything lives in the story .txt file (check-story.bat and make-video.bat sync it to episode.json):

   a) THE ITEM
      A sword, drawn in code:
        item: katana | saya=#1b1b22 | tsuka=#f4f1ea | wrap=#6e1f2a | tsuba=#d6ad55 | fittings=#d6ad55 | cord=#b3161c | blade=#e2ebf2 | tsubaShape=round
        (tsubaShape: round | square | flower)

      Anything else (a hat, a mask, a fruit, a book ...): save a transparent PNG in public\art\pawn-shop\items\,
      then set:
        item: art/pawn-shop/items/straw-hat.png | aspect=1.4

      Also set:
        item title:     name card when the owner names it ("WADO ICHIMONJI")
        item subtitle:  small line under it ("ONE OF THE 21 GREAT GRADE BLADES")
        currency:       money sign (One Piece berries: ฿)
        threat word:    the word in script line 10 the red slashes land on ("Zoro")
        cursed: yes     (optional) a cursed item: it arrives wrapped in red cloth, the lamps stutter when the
                        owner unwraps it, and it glows red in its case
        polish: coin    (optional) what the owner polishes in his first shot: goblet (default) or coin

   b) THE FLASHBACK (1-based script line numbers)
        flashback:
        6 = forge
        7, 8 = duel (2001)
        9 = oath
      Panels: forge | duel (count) | oath | relic | test | stance
        test    Zoro's luck test: the blade thrown up, it misses his arm, bites the floor; he pulls it out, raises it
        stance  a swordsman in a low stance, the blade forward, a glint running along it

   c) THE WORDS AND THE PRICES
      Fill in the 20 script lines (keep their order, speakers and [pause N] beats), then set the 6 prices
      (trigger word must match the exact word in that line):
        prices:
        ask = 100000000 | JACK ASKS | hundred
        lowball = 20000000 | OWNER OFFERS | Twenty
        counter = 90000000 | JACK ASKS | Ninety
        final_offer = 30000000 | OWNER OFFERS | Thirty
        last_offer = 45000000 | FINAL OFFER | Forty-five
        deal = 45000000 | SOLD | Deal
      A longer bargain? Add more keys (counter2 = ...) and give each its line with @N ("Twenty @14"): the tags
      show in the order they are spoken (see pawn-01-sandai-kitetsu.txt).

3. CHECK, WATCH, AND MAKE (same commands as all stories)

     check-story.bat stories\anime-pawn-shop\pawn-04-straw-hat.txt   (validates script, item, threat word & prices)
     preview.bat     stories\anime-pawn-shop\pawn-04-straw-hat.txt   (live preview in the browser)
     make-video.bat  stories\anime-pawn-shop\pawn-04-straw-hat.txt   (voice + video + covers + captions + UPLOAD.txt)

   Output: out\anime-pawn-shop\<slug>\
     <slug>.mp4
     youtube\    thumbnail.jpg  captions.srt  youtube.txt
     instagram\  cover.jpg  grid-4x5.jpg  caption.txt
     UPLOAD.txt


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
  A script with other lines needs a "shots:" block in the story (shot = anchor, one per line), where anchor "L5"
  cuts on the first word of line 5 (0-based), "L5-0.4" 0.4 s before it, and "A5+0.3" 0.3 s after line 5 ends.
  The shots are the names in KINDS in PawnAnimeEpisode.tsx (twoShotJack = the two-shot with Jack talking);
  STANDARD there is the default list. Shots cued after the last line (jackLeave, final) get the time they need:
  the end card waits for them.
