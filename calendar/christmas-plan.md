# Christmas plan: Hissatsu Anime, 18 November – 25 December 2026

India time. **You test every video before it goes up.**
**You only need to be here at night.** Everything is done in one night routine, and the videos go live by themselves at 1 PM and 7 PM.

## 1. The goal

| | Now (17 Nov) | Christmas target | 1 February target | Why |
|---|---|---|---|---|
| Subscribers | 19 | **500** | **1,000** | Both monetization stages need these |
| Long-video watch hours | 0 | **1,500** | **4,000** | The realistic route to ad revenue. Shorts watch hours don't count |
| Views per Short | 975 | **2,300** | Keep growing | This is what 500 subscribers needs at two uploads a day |
| Stayed to watch | 54.6% | **55% or more** | 55% or more | Shows that the opening works |
| Average % viewed | 53.0% | **60% or more** | 60% or more | Shows that the video holds viewers |

**YouTube will not pay before Christmas.** Review takes about a month, and payment comes the month after earning. The target is to reach **1,000 subscribers and 4,000 long-video hours and apply before 1 February 2027**, when new channels will need 8,000 hours or 20 million Shorts views. For money before Christmas, sell custom animated videos to clients as separate work.

**The two daily uploads**

| Time | What goes up |
|---|---|
| **1 PM** | A mix, in turn: Jujutsu Kaisen, Naruto, Black Clover, Bleach, then the latest anime |
| **7 PM** | One Piece, every day |
| **1 PM Saturday + Christmas Day** | A long video instead of the mix |

**Names:** every script says a character's full name, and the narrator must say it correctly; respellings go in `pronunciations.txt`. Every Devil Fruit is named in Japanese and English, for example *Luffy's Gomu Gomu no Mi, the Gum-Gum Fruit*. English fruit names follow the official translation, so confirm each one at the fact-check.

**Every Short must make sense on its own and end on a question.** YouTube ranks each video for each viewer, and most people meet a Short in the feed without seeing what came before it. So no Short ends with *"Next: ..."*: the shorter Naruto cuts drop that line too.

## 2. Every video, step by step

| Step | When | What to do | How |
|---|---|---|---|
| **1. Write** | On the batch day (section 7) | Read the scripts from Claude Code and confirm them | Every Short: hook of 10 words or fewer, 25 to 40 seconds |
| **2. Make** | **At night, 2 days before** it goes live (see the *Make + test tonight* column) | Make the video | `make-video.bat stories\<anime>\<video>.txt` → `out\<video>\` |
| **3. Test** | Right after making it | Watch the whole video once | Use the test list in section 3 |
| **4. Fix** | If something is wrong | Tell Claude Code **the video, the second, and what looks wrong**. After the fix, make it again and test again | If a video isn't ready, post the next one that passed its test and move this one later. Never post a weak video just to fill a slot |
| **5. Schedule** | **The night before** | Schedule it on YouTube and Instagram | Use the upload list in section 4 |
| **6. Live** | **1 PM / 7 PM, by itself** | Nothing to do | YouTube and Instagram publish it on time |
| **7. Reply** | **That night** | Check both went live, pin the comment, answer every comment, share the Reel to your Story | The pinned comment is in `UPLOAD.txt` |
| **8. Done** | **That night** | Move the story file into its `uploaded` folder and tick **Done** below | For example `stories\one-piece\uploaded\` |

## 3. Test list (step 3)

| Check | Good | If not |
|---|---|---|
| Hook | The first line has 10 words or fewer and makes you want the answer | Fix (step 4) |
| Names | Every character is said by their **full name** (Satoru Gojo, Monkey D. Luffy), and the narrator says it correctly | Fix: add the name to `pronunciations.txt` |
| Devil Fruits | Every fruit is named in **Japanese and English** (Gomu Gomu no Mi, the Gum-Gum Fruit) | Fix |
| Length | 25 to 40 seconds | Fix |
| Works alone | Someone who never saw the earlier videos still understands it | Fix |
| Facts | Every fact matches the anime or manga, and nothing goes past the newest aired episode | Fix |
| Characters | Everyone looks right, nobody is missing, nothing is cut off | Fix |
| Words | Captions and on-screen text are readable and spelled right | Fix |
| Sound | The voice is clear, names are said correctly, music is not too loud | Fix: names go in `pronunciations.txt` |
| Ending | The last line is a question viewers want to answer | Fix |
| Cover | The cover text is big, readable and spelled right | Fix |
| Story check | `check-story.bat <story.txt>` shows no errors | Fix |

**Long videos also need:** chapters in the description, an end screen in the last 20 seconds, and a thumbnail that is readable at small size.

## 4. Upload list (step 5)

| | YouTube Short | Instagram Reel |
|---|---|---|
| Video | `out\<video>\<video>.mp4` | The same video |
| Title, description, tags | Copy them from `youtube\youtube.txt`. `UPLOAD.txt` in the same folder lists every step | Caption from `instagram\caption.txt` |
| Cover | `youtube\thumbnail.jpg` | `instagram\cover.jpg` |
| Subtitles | `youtube\captions.srt` | Already in the video |
| Playlist / extra | The playlist for that anime (make **Naruto Explained**, **One Piece Explained**, **Black Clover Explained**, **Bleach Explained** and **Dragon Ball Explained**). If Studio offers a Shorts **series**, add each Short to its series too. Related video: **the newest long video for that anime**, or the newest long video | Share to your Story the next night |
| Time | Schedule **1:00 PM** or **7:00 PM** | Schedule the same time (see below) |
| Never | Re-upload a Short that's already up | |

**Long videos are YouTube only.** Follow the end-screen and Related-video steps in that video's `UPLOAD.txt`.

### Scheduling on Instagram

| Try | What to do |
|---|---|
| **1. In the app** | Make the Reel as usual. On the last screen open **More options** or **Advanced settings**, turn on **Schedule**, and pick the date and time |
| **2. Switch the account (free)** | If there is no Schedule button: Profile → ☰ menu → **Account type and tools** → **Switch to professional account** → choose **Creator**. Then try 1 again |
| **3. On the computer** | Open **business.facebook.com** (Meta Business Suite) → **Planner** or **Content** → create a **Reel** → **Schedule** |
| **4. If nothing works** | Post **one Reel each night** by hand during the night routine. YouTube stays scheduled as normal |

## 5. The night routine (about 1 hour)

Do these in this order, so the computer makes the videos while you do the rest.

| Order | What | Where |
|---|---|---|
| **1** | **Start making** the videos in tonight's *Make + test* column | `make-video.bat` |
| **2** | **Reply:** check today's two videos went live, pin the comment, answer every comment | YouTube and Instagram |
| **3** | **Schedule tomorrow's two videos** for 1 PM and 7 PM | YouTube and Instagram |
| **4** | **Test** tonight's new videos | Section 3 |
| **5** | Move today's story files to `uploaded` and tick **Done** | Section 6 |

## 6. Day by day

Tick **Done** at night, when the day's videos are live.

### This week

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Wed 18 Nov | — | — | — | — | ☐ |
| Thu 19 Nov | **P1-01 Sharingan** | — | — | P1-01 went up ✔. **Confirm batch 1** (section 7) | ☐ |
| Fri 20 Nov | **Fullmetal Alchemist: Equivalent Exchange** | **JJK: Domain Expansion** | — | Domain Expansion and Fullmetal Alchemist went up ✔. L1 and the One Piece Shorts moved a day later | ☐ |
| Sat 21 Nov | **L1 Naruto's Power System** (long video) | **One Piece: The Power System** | P1-02 Mangekyō | L1 and One Piece: The Power System went up ✔. **Confirm batch 2**. Set L1 as the Related video on the Naruto Shorts | ☐ |
| Sun 22 Nov | **Bleach: Shikai vs Bankai** | — | — | Bleach: Shikai vs Bankai went up ✔ (instead of P1-02, which moves to 25 Nov) | ☐ |

### Week of 23 November

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Mon 23 Nov | — | **One Piece: The Three Kinds of Haki** | One Piece: Gear Second | Three Kinds of Haki went up this morning ✔. **Monday check** (target: 84 subscribers; about 32-35 now). **Confirm batch 3**. Escanor and Luffy's Gears are made for tomorrow | ☐ |
| Tue 24 Nov | **Seven Deadly Sins: Escanor** | **One Piece: Luffy's Gears** | Black Clover: Asta's Anti-Magic, One Piece: Gear Third | — | ☐ |
| Wed 25 Nov | **P1-02 Mangekyō** (shorter cut) | **One Piece: Gear Second** (new) | Bleach: Every Zanpakuto Has a Spirit, One Piece: Gear Fourth | — | ☐ |
| Thu 26 Nov | **Black Clover: Asta's Anti-Magic** (new) | **One Piece: Gear Third** (new) | L2 Every Sharingan Power, One Piece: Gear Fifth | — | ☐ |
| Fri 27 Nov | **Bleach: Every Zanpakuto Has a Spirit** (new) | **One Piece: Gear Fourth** (new) | Dragon Ball: Beerus, One Piece: Observation Haki | — | ☐ |
| Sat 28 Nov | **L2 Every Sharingan Power** (long video) | **One Piece: Gear Fifth** (new) | One Piece: Armament Haki | Set L2 as the Related video on the Naruto Shorts | ☐ |
| Sun 29 Nov | **Dragon Ball: Beerus** (new) | **One Piece: Observation Haki** (new) | P1-03 Amaterasu, One Piece: Conqueror's Haki | — | ☐ |

### Week of 30 November

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Mon 30 Nov | **Why Gojo Covers His Eyes** | **One Piece: Armament Haki** (new) | Black Clover: The Five-Leaf Grimoire, One Piece: The Three Types of Devil Fruit | **Monday check** (target: 175 subscribers, 50 long-video hours). **Confirm batch 4**. Finish the L3 fact-check | ☐ |
| Tue 1 Dec | **P1-03 Amaterasu** (shorter cut) | **One Piece: Conqueror's Haki** (new) | Bleach: Ichigo's Hollow Mask, One Piece: Why Devil Fruit Users Can't Swim | — | ☐ |
| Wed 2 Dec | **Black Clover: The Five-Leaf Grimoire** (new) | **One Piece: The Three Types of Devil Fruit** (new) | Dragon Ball: Super Saiyan God, One Piece: Mythical Zoans | — | ☐ |
| Thu 3 Dec | **Bleach: Ichigo's Hollow Mask** (new) | **One Piece: Why Devil Fruit Users Can't Swim** (new) | OP1 One Piece's Power System, Fully Explained, One Piece: SMILE Fruits | — | ☐ |
| Fri 4 Dec | **Dragon Ball: Super Saiyan God** (new) | **One Piece: Mythical Zoans** (new) | JJK: Gojo's Infinity, One Piece: Devil Fruit Awakening | — | ☐ |
| Sat 5 Dec | **OP1 One Piece's Power System, Fully Explained** (long video) | **One Piece: SMILE Fruits** (new) | P1-04 Tsukuyomi, One Piece: The Legendary Swords | Set OP1 as the Related video on every One Piece Short | ☐ |
| Sun 6 Dec | **JJK: Gojo's Infinity** (new) | **One Piece: Devil Fruit Awakening** (new) | Black Clover: Yuno's Four-Leaf Grimoire, One Piece: Mihawk's Yoru | — | ☐ |

### Week of 7 December

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Mon 7 Dec | **P1-04 Tsukuyomi** (shorter cut) | **One Piece: The Legendary Swords** (new) | Bleach: Getsuga Tensho, One Piece: Zoro's Enma | **Monday check** (target: 266 subscribers, 200 long-video hours). **Confirm batch 5**. Choose Latest pick 1 | ☐ |
| Tue 8 Dec | **Black Clover: Yuno's Four-Leaf Grimoire** (new) | **One Piece: Mihawk's Yoru** (new) | Dragon Ball: Golden Frieza, Devil Fruit: Luffy's Gomu Gomu no Mi (Gum-Gum Fruit) | — | ☐ |
| Wed 9 Dec | **Bleach: Getsuga Tensho** (new) | **One Piece: Zoro's Enma** (new) | JJK: Hollow Purple, Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit) | — | ☐ |
| Thu 10 Dec | **Dragon Ball: Golden Frieza** (new) | **Devil Fruit: Luffy's Gomu Gomu no Mi (Gum-Gum Fruit)** (new) | L3 Most Powerful Techniques, Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit) | — | ☐ |
| Fri 11 Dec | **JJK: Hollow Purple** (new) | **Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit)** (new) | P1-05 Susanoo, Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit) | — | ☐ |
| Sat 12 Dec | **L3 Most Powerful Techniques** (long video) | **Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit)** (new) | Black Clover: Liebe, Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit) | Set L3 as the Related video on the Naruto Shorts | ☐ |
| Sun 13 Dec | **P1-05 Susanoo** (shorter cut) | **Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit)** (new) | Bleach: Aizen's Kyoka Suigetsu, Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit) | — | ☐ |

### Week of 14 December

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Mon 14 Dec | **Black Clover: Liebe** (new) | **Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit)** (new) | Tokyo Revengers: Takemichi's Time Leaps, Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit) | **Monday check** (target: 357 subscribers, 500 long-video hours). **Confirm batch 6** | ☐ |
| Tue 15 Dec | **Bleach: Aizen's Kyoka Suigetsu** (new) | **Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit)** (new) | JJK: Black Flash, Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit) | — | ☐ |
| Wed 16 Dec | **Tokyo Revengers: Takemichi's Time Leaps** (new) | **Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit)** (new) | P1-06 Chidori, Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit) | — | ☐ |
| Thu 17 Dec | **JJK: Black Flash** (new) | **Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit)** (new) | OP2 Every One Piece Arc, Part 1, Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit) | — | ☐ |
| Fri 18 Dec | **P1-06 Chidori** (shorter cut) | **Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit)** (new) | Black Clover: The Dark Triad, Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit) | — | ☐ |
| Sat 19 Dec | **OP2 Every One Piece Arc, Part 1** (long video) | **Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit)** (new) | Bleach: Byakuya's Senbonzakura, Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit) | Set OP2 as the Related video on the One Piece Shorts | ☐ |
| Sun 20 Dec | **Black Clover: The Dark Triad** (new) | **Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit)** (new) | Latest pick 1, Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit) | — | ☐ |

### Week of 21 December

| Day | 1 PM live | 7 PM live | Make + test tonight | Also tonight | Done |
|---|---|---|---|---|---|
| Mon 21 Dec | **Bleach: Byakuya's Senbonzakura** (new) | **Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit)** (new) | JJK: Sukuna's Twenty Fingers, Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit) | **Monday check** (target: 448 subscribers, 1,000 long-video hours) | ☐ |
| Tue 22 Dec | **Latest pick 1** (new) | **Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit)** (new) | P1-07 Sharingan vs Byakugan, Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit) | — | ☐ |
| Wed 23 Dec | **JJK: Sukuna's Twenty Fingers** (new) | **Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit)** (new) | OP3 Every One Piece Arc, Part 2, One Piece: The Strongest Devil Fruit | — | ☐ |
| Thu 24 Dec | **P1-07 Sharingan vs Byakugan** (shorter cut) | **Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit)** (new) | — | — | ☐ |
| Fri 25 Dec | **OP3 Every One Piece Arc, Part 2** (long video) | **One Piece: The Strongest Devil Fruit** (new) | — | **Christmas check** (target: 500 subscribers, 1,500 long-video hours). Set OP3 as the Related video on the One Piece Shorts | ☐ |

## 7. New videos

Claude Code drafts the scripts. You confirm them on the batch day, then Claude Code builds the scenes.

| Batch | Confirm on | Videos | First one goes live |
|---|---|---|---|
| 1 | Thu 19 Nov |  | — |
| 2 | Sat 21 Nov | 1 Naruto shorter cut | Wed 25 Nov |
| 3 | Mon 23 Nov | 7 One Piece Shorts, 1 Black Clover Short, 1 Bleach Short, 1 Latest anime Short, 1 Naruto shorter cut | Wed 25 Nov |
| 4 | Mon 30 Nov | 2 Black Clover Shorts, 7 One Piece Shorts, 1 Bleach Short, 1 Latest anime Short, OP1, 1 Jujutsu Kaisen Short, 1 Naruto shorter cut | Wed 2 Dec |
| 5 | Mon 7 Dec | 2 Bleach Shorts, 7 One Piece Shorts, 1 Latest anime Short, 1 Jujutsu Kaisen Short, L3 scenes, 1 Naruto shorter cut, 1 Black Clover Short | Wed 9 Dec |
| 6 | Mon 14 Dec | 2 Latest anime Shorts, 10 One Piece Shorts, 2 Jujutsu Kaisen Shorts, 2 Naruto shorter cuts, OP2, 1 Black Clover Short, 1 Bleach Short, OP3 | Wed 16 Dec |

**L3** is written but waits for your fact-check. Finish it by Mon 30 Nov so its scenes can be built.

| Rule | What to do |
|---|---|
| **No spoilers** | Only use what has already aired in the anime. Check the newest episode on the day you confirm the script |
| **Devil Union** | Keep this Short only if the power has been shown in the Black Clover anime by the day you confirm it. If it hasn't, swap in another Black Clover power |
| **Latest anime** | The two *Latest pick* slots are chosen on the Monday check before them, from the newest episodes |
| **A big new episode** | Any Short can be swapped for a hot topic, if its script is confirmed at least 3 days before it goes live |
| **A character isn't ready** | Show the power with the fruit, the sword or a silhouette instead. Don't hold the video back |

| Video | The idea | Goes live |
|---|---|---|
| One Piece: Gear Second | Pumping blood like an engine for speed | Wed 25 Nov 7 PM |
| Black Clover: Asta's Anti-Magic | How a boy with no magic cancels any spell | Thu 26 Nov 1 PM |
| One Piece: Gear Third | Blowing air into his bones for giant attacks | Thu 26 Nov 7 PM |
| Bleach: Every Zanpakuto Has a Spirit | Why a sword talks back | Fri 27 Nov 1 PM |
| One Piece: Gear Fourth | Boundman, Tankman and Snakeman | Fri 27 Nov 7 PM |
| One Piece: Gear Fifth | The Hito Hito no Mi, Model: Nika (Human-Human Fruit, Model: Nika) | Sat 28 Nov 7 PM |
| Dragon Ball: Beerus | Why even gods fear the God of Destruction | Sun 29 Nov 1 PM |
| One Piece: Observation Haki | Sensing attacks, and seeing the future | Sun 29 Nov 7 PM |
| One Piece: Armament Haki | Hardening, and hitting from the inside | Mon 30 Nov 7 PM |
| One Piece: Conqueror's Haki | The power of kings, and why so few have it | Tue 1 Dec 7 PM |
| Black Clover: The Five-Leaf Grimoire | Why Asta's grimoire is so different | Wed 2 Dec 1 PM |
| One Piece: The Three Types of Devil Fruit | Paramecia, Zoan and Logia | Wed 2 Dec 7 PM |
| Bleach: Ichigo's Hollow Mask | Borrowing power from the enemy inside | Thu 3 Dec 1 PM |
| One Piece: Why Devil Fruit Users Can't Swim | The sea, and the stone that copies it | Thu 3 Dec 7 PM |
| Dragon Ball: Super Saiyan God | The ritual that takes six Saiyans | Fri 4 Dec 1 PM |
| One Piece: Mythical Zoans | The rarest fruits of all | Fri 4 Dec 7 PM |
| OP1 One Piece's Power System, Fully Explained | Haki, Devil Fruits and the legendary swords, in one guide | Sat 5 Dec 1 PM |
| One Piece: SMILE Fruits | Fake fruits, and the price Kaido's army paid | Sat 5 Dec 7 PM |
| JJK: Gojo's Infinity | Why nothing can touch him | Sun 6 Dec 1 PM |
| One Piece: Devil Fruit Awakening | What awakening unlocks, and who has done it | Sun 6 Dec 7 PM |
| One Piece: The Legendary Swords | Supreme, Great and Skillful Grade blades | Mon 7 Dec 7 PM |
| Black Clover: Yuno's Four-Leaf Grimoire | The wind mage who is Asta's greatest rival | Tue 8 Dec 1 PM |
| One Piece: Mihawk's Yoru | The world's strongest swordsman's blade | Tue 8 Dec 7 PM |
| Bleach: Getsuga Tensho | Ichigo's signature attack, and its final form | Wed 9 Dec 1 PM |
| One Piece: Zoro's Enma | The sword that drains its user | Wed 9 Dec 7 PM |
| Dragon Ball: Golden Frieza | How Frieza came back stronger | Thu 10 Dec 1 PM |
| Devil Fruit: Luffy's Gomu Gomu no Mi (Gum-Gum Fruit) | The fruit with a secret name | Thu 10 Dec 7 PM |
| JJK: Hollow Purple | What happens when Blue and Red combine | Fri 11 Dec 1 PM |
| Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit) | Fire that passed from brother to brother | Fri 11 Dec 7 PM |
| Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit) | The power that can shake the world | Sat 12 Dec 7 PM |
| Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit) | The ultimate fruit, and its deadliest move | Sun 13 Dec 7 PM |
| Black Clover: Liebe | The devil living inside Asta's grimoire | Mon 14 Dec 1 PM |
| Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit) | Darkness that pulls everything in | Mon 14 Dec 7 PM |
| Bleach: Aizen's Kyoka Suigetsu | Total control of all five senses | Tue 15 Dec 1 PM |
| Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit) | Why magma beats fire | Tue 15 Dec 7 PM |
| Tokyo Revengers: Takemichi's Time Leaps | How a handshake sends him back in time | Wed 16 Dec 1 PM |
| Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit) | Moving at the speed of light | Wed 16 Dec 7 PM |
| JJK: Black Flash | A hit timed to a millionth of a second | Thu 17 Dec 1 PM |
| Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit) | Freezing a whole sea | Thu 17 Dec 7 PM |
| Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit) | The self-made god of lightning | Fri 18 Dec 7 PM |
| OP2 Every One Piece Arc, Part 1 | Island by island, from Romance Dawn to Skypiea | Sat 19 Dec 1 PM |
| Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit) | Sand that drains the water from anything | Sat 19 Dec 7 PM |
| Black Clover: The Dark Triad | Dante, Vanica and Zenon, and their link to devils | Sun 20 Dec 1 PM |
| Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit) | The Marine made of smoke | Sun 20 Dec 7 PM |
| Bleach: Byakuya's Senbonzakura | A sword that becomes a thousand blades | Mon 21 Dec 1 PM |
| Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit) | Why a clown is immune to swords | Mon 21 Dec 7 PM |
| Latest pick 1 | Chosen on the Monday check before it, from the newest episodes | Tue 22 Dec 1 PM |
| Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit) | Arms that bloom anywhere | Tue 22 Dec 7 PM |
| JJK: Sukuna's Twenty Fingers | Why his power was split | Wed 23 Dec 1 PM |
| Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit) | A reindeer who ate the human fruit | Wed 23 Dec 7 PM |
| Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit) | Blue flames that heal | Thu 24 Dec 7 PM |
| OP3 Every One Piece Arc, Part 2 | Christmas special: from Water 7 to Marineford | Fri 25 Dec 1 PM |
| One Piece: The Strongest Devil Fruit | Christmas vote: viewers pick the winner | Fri 25 Dec 7 PM |

## 8. Characters to build

Already built: Naruto Uzumaki, Sasuke Uchiha, Kakashi Hatake, Sakura Haruno, Rock Lee, Minato Namikaze, Itachi Uchiha, Jiraiya, Might Guy, Yamato, Satoru Gojo and Gon Freecss.

| Character | First used in | First goes live | Ready by | Done |
|---|---|---|---|---|
| **Edward Elric and Alphonse Elric** | Fullmetal Alchemist: Equivalent Exchange | Fri 20 Nov | Thu 19 Nov | ☐ |
| **Monkey D. Luffy** | One Piece: The Power System | Sat 21 Nov | Thu 19 Nov | ☐ |
| **Charlotte Katakuri** | One Piece: The Three Kinds of Haki | Mon 23 Nov | Fri 20 Nov | ☐ |
| **Asta** | Black Clover: Asta's Anti-Magic | Thu 26 Nov | Mon 23 Nov | ☐ |
| **Beerus** | Dragon Ball: Beerus | Sun 29 Nov | Thu 26 Nov | ☐ |
| **Ichigo Kurosaki** | Bleach: Ichigo's Hollow Mask | Thu 3 Dec | Mon 30 Nov | ☐ |
| **Son Goku** | Dragon Ball: Super Saiyan God | Fri 4 Dec | Tue 1 Dec | ☐ |
| **Dracule Mihawk** | One Piece: Mihawk's Yoru | Tue 8 Dec | Sat 5 Dec | ☐ |
| **Yuno** | Black Clover: Yuno's Four-Leaf Grimoire | Tue 8 Dec | Sat 5 Dec | ☐ |
| **Roronoa Zoro** | One Piece: Zoro's Enma | Wed 9 Dec | Sun 6 Dec | ☐ |
| **Frieza** | Dragon Ball: Golden Frieza | Thu 10 Dec | Mon 7 Dec | ☐ |
| **Portgas D. Ace** | Devil Fruit: Ace's Mera Mera no Mi (Flame-Flame Fruit) | Fri 11 Dec | Tue 8 Dec | ☐ |
| **Edward Newgate (Whitebeard)** | Devil Fruit: Whitebeard's Gura Gura no Mi (Tremor-Tremor Fruit) | Sat 12 Dec | Wed 9 Dec | ☐ |
| **Trafalgar D. Water Law** | Devil Fruit: Law's Ope Ope no Mi (Op-Op Fruit) | Sun 13 Dec | Thu 10 Dec | ☐ |
| **Marshall D. Teach (Blackbeard)** | Devil Fruit: Blackbeard's Yami Yami no Mi (Dark-Dark Fruit) | Mon 14 Dec | Fri 11 Dec | ☐ |
| **Liebe** | Black Clover: Liebe | Mon 14 Dec | Fri 11 Dec | ☐ |
| **Sakazuki (Akainu)** | Devil Fruit: Akainu's Magu Magu no Mi (Mag-Mag Fruit) | Tue 15 Dec | Sat 12 Dec | ☐ |
| **Sosuke Aizen** | Bleach: Aizen's Kyoka Suigetsu | Tue 15 Dec | Sat 12 Dec | ☐ |
| **Borsalino (Kizaru)** | Devil Fruit: Kizaru's Pika Pika no Mi (Glint-Glint Fruit) | Wed 16 Dec | Sun 13 Dec | ☐ |
| **Takemichi Hanagaki** | Tokyo Revengers: Takemichi's Time Leaps | Wed 16 Dec | Sun 13 Dec | ☐ |
| **Kuzan (Aokiji)** | Devil Fruit: Aokiji's Hie Hie no Mi (Chilly-Chilly Fruit) | Thu 17 Dec | Mon 14 Dec | ☐ |
| **Yuji Itadori** | JJK: Black Flash | Thu 17 Dec | Mon 14 Dec | ☐ |
| **Enel** | Devil Fruit: Enel's Goro Goro no Mi (Rumble-Rumble Fruit) | Fri 18 Dec | Tue 15 Dec | ☐ |
| **Sir Crocodile** | Devil Fruit: Crocodile's Suna Suna no Mi (Sand-Sand Fruit) | Sat 19 Dec | Wed 16 Dec | ☐ |
| **Nami, Usopp and Vinsmoke Sanji** | OP2 Every One Piece Arc, Part 1 | Sat 19 Dec | Wed 16 Dec | ☐ |
| **Smoker** | Devil Fruit: Smoker's Moku Moku no Mi (Smoke-Smoke Fruit) | Sun 20 Dec | Thu 17 Dec | ☐ |
| **Dante, Vanica and Zenon Zogratis** | Black Clover: The Dark Triad | Sun 20 Dec | Thu 17 Dec | ☐ |
| **Buggy** | Devil Fruit: Buggy's Bara Bara no Mi (Chop-Chop Fruit) | Mon 21 Dec | Fri 18 Dec | ☐ |
| **Byakuya Kuchiki** | Bleach: Byakuya's Senbonzakura | Mon 21 Dec | Fri 18 Dec | ☐ |
| **Nico Robin** | Devil Fruit: Robin's Hana Hana no Mi (Flower-Flower Fruit) | Tue 22 Dec | Sat 19 Dec | ☐ |
| **Tony Tony Chopper** | Devil Fruit: Chopper's Hito Hito no Mi (Human-Human Fruit) | Wed 23 Dec | Sun 20 Dec | ☐ |
| **Ryomen Sukuna** | JJK: Sukuna's Twenty Fingers | Wed 23 Dec | Sun 20 Dec | ☐ |
| **Marco** | Devil Fruit: Marco's Tori Tori no Mi, Model: Phoenix (Bird-Bird Fruit) | Thu 24 Dec | Mon 21 Dec | ☐ |

## 9. Every Monday night (15 minutes)

| Do | Where |
|---|---|
| Export Content (last 28 days) with **engaged views, stayed to watch, average % viewed, subscribers and watch time** | YouTube Studio → Analytics → Advanced mode |
| Screenshot the **retention graph** of the week's best and worst Short | YouTube Studio → the video → Analytics → Engagement |
| Export or screenshot **each Reel's insights** | Meta Business Suite or the Instagram app |
| Put the files in `Report\` and tell Claude Code | This project |
| Compare with the targets in section 6 | Section 6 |
| Compare the five 1 PM anime: give the best one more slots | Tell Claude Code which one |

## 10. Calendar

`calendar\christmas-plan.ics` has **one reminder each night at 10 PM** with that night's whole list, so it doesn't clash with the Ren & Yuki reminder at 9 PM. In Google Calendar on a computer: Settings → **Add calendar → Create new calendar** (*Hissatsu Christmas*) → **Import & export → Import** → choose the file and that calendar. If you imported an earlier version, delete that calendar first so reminders don't repeat.

This plan is made by `calendar\make-plan.cjs`. Ask Claude Code to change the schedule there, so every date stays in step.

**After Christmas:** post **L4 The Rinnegan and the Six Paths of Pain** (promised at the end of L3, now Sat 26 Dec), Caesar Clown's Gasu Gasu no Mi (Gas-Gas Fruit), Devil Fruit: Doflamingo's Ito Ito no Mi (String-String Fruit), Devil Fruit: Katakuri's Mochi Mochi no Mi (Mochi-Mochi Fruit), Devil Fruit: Big Mom's Soru Soru no Mi (Soul-Soul Fruit), Devil Fruit: Kuma's Nikyu Nikyu no Mi (Paw-Paw Fruit), Devil Fruit: Bartolomeo's Bari Bari no Mi (Barrier-Barrier Fruit), Devil Fruit: Kaido's Uo Uo no Mi (Fish-Fish Fruit, Model: Azure Dragon), Black Clover: Devil Union, Latest pick 2, Every One Piece Arc Part 3 (Fish-Man Island onwards), the rest of the Naruto shorter cuts (P1-08 to P2-11), Gon's Jajanken, and more Devil Fruit Shorts. Keep posting until you reach 1,000 subscribers and 4,000 long-video hours, then apply straight away.
