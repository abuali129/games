# Jump games: handover

How the four Arabic "Roblox-like" learning games in this repository are made, and how to make the next one.
Give this file to a new session together with the new lesson pages. Everything here was checked against the code on 26 December 2026.

---

## 1. Start here (paste this into a new session)

> I have a repository, `abuali129/games`, with my learning games. Read `jump-kit/HANDOVER.md` in it first and follow it.
> I am attaching lesson pages. Make a **new** Roblox-like Arabic 3D jumping game for them, in the same style as `matter-jump`.
> Show it to me privately first. Add it to my public games page only after I say yes.

Attach photos, screenshots or a PDF of the lesson. A review sheet **with the model answers** works best.

**What the owner wants from these games:** a fast daily recap, for use after a lesson or a review sheet. Short, direct and fun. The owner is often in a hurry, so make sensible choices without a list of questions, and report briefly in plain words.

---

## 2. What exists

| Folder | Name | For | Worlds | Save key |
|---|---|---|---|---|
| `shapes-jump` | قفزة الأشكال | Maths, chapter 7: solids and plane shapes, about ages 7 to 8 | 6 (`w1`–`w6`) | `shapes-obby-1` |
| `science-jump` | قفزة العلوم | Grade 6 science, test 3: chemical change, reactions, acids, pollution, energy, periodic table | 6 (`s1`–`s6`) | `science-obby-1` |
| `earth-jump` | قفزة الأرض | Grade 5 science, test 3: reproduction, life cycles, Earth's layers, volcanoes, weathering, soil | 6 (`g1`–`g6`) | `earth-obby-1` |
| `matter-jump` | قفزة المادة | Younger children: solids, liquids, gases, measuring | 5 (`m1`–`m5`) | `matter-obby-1` |

Live at `https://abuali129.github.io/games/<folder>/`. The list page is `index.html` at the top of the repository.

Each game is a **separate, complete copy** of the engine. A fix in one does not reach the others. This is on purpose: a new game can never break an old one.
`matter-jump` is the newest copy: **start new games from it**.

Not covered here: `shardfall-isle` and the other games in the repository. They are built differently.

---

## 3. The design rules

These are the owner's rules. They matter more than any feature.

1. **The lesson is how you win.** The child stands on the right answer, builds the shape, fills the cylinder. Never a quiz that interrupts a game.
2. **Do first, name it after.** Let the child do the thing, then show the term in one short line.
3. **Mistakes teach.** A wrong choice always says *why*, then lets the child try again. No blame, no lost progress. After two misses on a question, the right platform glows.
4. **Everything is open.** All worlds can be entered from the first minute, in any order.
5. **Something to touch, not only text.** Each world should have at least one big thing to act on (a giant flower, a scale, a periodic table to walk on), not just answer platforms.
6. **Mix thinking and jumping.** After each learning part comes a short parkour part.
7. **Short.** A world is 5 to 8 parts. A sentence on screen is one line if possible.
8. **Follow the book.** Use the book's own words, numbers and model answers, even where another source differs. If the book has a likely slip, tell the owner; don't change it silently.
9. **No ambiguous wrong answers.** A wrong choice must be clearly wrong *to a careful child*. Examples of traps we avoided: a square as a wrong answer for "rectangle"; "smooth" when both glass and yarn are smooth; "hard" when both rock and glass are hard.
10. **One new game per request**, unless the owner says to add to an old one.

### Words

- Arabic, right to left, Eastern digits (٠١٢٣). Use `ar(n)` for every number shown.
- **Younger children** (about grades 1 to 3): full tashkeel, very short sentences, a real 3D object with each word. **Grades 5 and 6:** no tashkeel, still short.
- Address: use «هيا نجمع»، «هيا نرتّب»، «قفوا على». They fit boys and girls. Avoid masculine singular commands. (`shapes-jump` is older and still has some.)
- Praise is plain: رائع! ممتاز! إجابة صحيحة!
- The new Arabic is written by Claude, so **ask the owner to check** the tashkeel, the wrong choices and the shortened explanations.
- Never put names of schools, teachers or children into a game or this repository. It is public.

---

## 4. What the player sees

- **Title → plaza.** A round island with one gate per world, a shop, pedestals with things from the lesson, a spring pad and coins.
- **A world** is a path in the sky. It is built one part at a time: the next part rises only when the task is done (after a parkour part it is already there). Each part begins with a white checkpoint and a flag. Falling returns the player to the last checkpoint.
- **End:** a cup, then a card with stars and two to four lines of "what did we learn". Stars: 3 for up to 2 misses, 2 for up to 6, otherwise 1. Falls do not count as misses.
- **Tower (برج التحدي):** endless mixed questions, 3 hearts, best score kept. Good for the night before a test.
- **Shop:** hats and pets bought with coins; hair, hijab, ghutra, skin and clothes are free.
- **Parent page** (صفحة ولي الأمر, or نتائجي in the older-grade games): opened from the worlds menu. Correct answers per world and the most frequent wrong choices.
- **Speaker button:** reads the question with the device's own Arabic voice, if it has one.
- **Controls:** left thumb moves, right side turns the camera, arrow button jumps. Keyboard: arrows or WASD, Space. Gamepad works.
- Progress is only in the browser (`localStorage`), separately for each game and device.

---

## 5. Files of one game

```
matter-jump/
  index.html      page, all CSS, HUD, panels, title and subtitle
  card.jpg        800×500 picture for the games page
  js/data.js      ALL lesson content: words, questions, worlds, order of the parts   ← most of the work
  js/shapes.js    3D things, signs, drawings on boards, giant floor pictures
  js/worlds.js    the plaza and every kind of part (the "machines")
  js/main.js      screen, camera, controls, menus, saving
  js/player.js    the blocky character, hats, pets, movement and collisions
  js/audio.js     sound effects, music and speech, all made in code
  lib/            three.js 0.188 (three.module.js, three.core.js, licence)
  fonts/          Baloo Bhaijaan 2, 600 and 800, Arabic and Latin (licence OFL.txt)
```

No build step: plain JavaScript modules and an import map. No sound, image or model files; everything is drawn in code. `player.js` and `audio.js` are identical in all four games and normally need no change.

---

## 6. Writing the content: `data.js`

### Questions

```js
// Q(what it says, right answer, wrong, wrong, explanation, picture)
const TOOL=[
  Q('بِماذا نَقيسُ طولَ القَلَمِ؟', ['مِسْطَرَةٌ','ruler'], ['ميزانٌ','scale'], ['مِخْبارٌ','cyl'], 'المِسْطَرَةُ تَقيسُ الطّولَ.'),
  Q('كَمْ مِلِّلِتْرًا في المِخْبارِ؟', '٥٠', '١٠٠', '٢٠', 'نَنْظُرُ إلى سَطْحِ السّائِلِ.', 'c50')];
```

- The right answer is always written first; the game shuffles the platforms.
- An answer is a word, or `[word, thing]` to put a turning 3D object above it (`matter-jump` only). The thing is a key of `thing()` in `shapes.js`.
- The last value, optional, is a drawing: a key of `DRAW` in `shapes.js` (in `science-jump`, of `EQ`).
- The explanation is shown after a right **and** a wrong answer, so write it to make sense in both.

`shapes-jump` uses its own question makers instead (`solidQ`, `planeQ`, `sideQ`, `cmpQ` and others).

### Worlds

```js
export const WORLDS=[{id:'m1', les:'١', name:'المادَّةُ الصُّلْبَةُ',
  sky:[0xc9702f,0xfff0cf],     // top and bottom of the sky; the first is also the menu colour
  floor:0xc99a5b,              // colour of the platforms
  learn:['…','…']}];           // lines on the end card
```

`les` is the small label on the gate: a lesson number such as `٤-١`, or a simple count. The word before it in the menu (الدرس or العالم) is in `openMap()` in `main.js`. Five or six worlds fit the plaza well.

### Order of the parts

```js
export const COURSE={
  m2:[['map',{…}], ['steps'], ['balance'], ['lava'], ['rows',()=>TOOL]],
};
```

Each item is `[kind, settings]`. All kinds are in the next section.

### The tower

`const ALL=[...DEF,...TOOL,…]` feeds `anyQ()`. **Add every new question list to it.**

---

## 7. The parts we can use

### Parkour (no question)

| Kind | What it is | Games |
|---|---|---|
| `steps` | Six platforms to jump across | all |
| `lava` | A road with red bars to pass or jump | all |
| `movers` | Three sliding platforms | all |
| `spin` | A disc with a turning red bar. **The hardest one** | all |
| `bounce` | Pink springs | all |
| `roll` | A road with rolling balls | all |
| `quake` | Platforms shake, fall after 1.5 seconds, then return | earth, matter |

In `earth-jump` and `matter-jump` a second value replaces the message, to tie it to the lesson: `['roll','انتباه! الجاذبية تدحرج الصخور.']`.

### Learning parts

| Kind | What the child does | Settings | Games |
|---|---|---|---|
| `rows` | Jumps on one of three answer platforms, several questions in a line | `()=>LIST` | all |
| `collect` | Touches all the right things, leaves the wrong ones | `{say, items:[[text, 1 or 0, thing?, why-not?]]}` | all (`shapes-jump` has its own item format) |
| `sort` | Carries cards, three at a time, to 2 or 3 bins | `{say, bins:[…], items:[[text, bin number, why, thing?]], bobj?:[thing per bin]}` | science, earth, matter |
| `order` | Touches picture cards in the right order (life cycles, steps) | `{say, items:[[name, drawing]], end}` for 3 or 4 items | earth, matter |
| `map` | Stands for a moment on the right part of a giant floor picture | `{kind, asks:[[part id, text]], end}` | earth (`flower`, `earth`, `soil`), matter (`ruler`) |
| `table` | The same on a full periodic table; groups light up | `[[group or symbol, text]]` | science |
| `reactor` | Presses the three buttons that speed up a reaction | none | science |
| `measure` | Fills a giant cylinder by tens, then presses "done" | `{goals:[50,90]}` | matter |
| `balance` | Carries pencils until both pans are level | none | matter |
| `pump` | Jumps on a pump; the balloon grows and gets heavier | none | matter |
| `verts`, `faces`, `edges` | Climbs a pyramid, paints a cube, lights its edges | none | shapes |
| `dots` | Walks from dot to dot to draw a shape | a key of `DOTS` | shapes |
| `build` | Carries pieces to fill a gap | a key of `BUILD` | shapes |

Limits: `collect` has 7 places, `sort` 3 bins, and the extra "thing" values work only in `matter-jump`.

**To use a part that is not in `matter-jump`**, copy its method from the other game's `worlds.js`, plus what it needs from `data.js` and `shapes.js`:

- `table`: `ROWS`, `CAT`, `catOf`, `NAMES` from `data.js` of `science-jump`.
- `map` with the flower, Earth or soil: those entries of `MAPS` in `shapes.js` of `earth-jump`, with the helpers above them (`ring`, `mir`, `PET`, `SEP`, `ST`) and the flower lines in `mapFloor`.
- `order` for butterflies, locusts and so on: their `DRAW` entries from `earth-jump`.
- `dots`, `build`, `verts`, `faces`, `edges`: `DOTS`, `BUILD`, `PLANE` and more from `shapes-jump`. These lean on older code, so expect some fitting.

### Which part suits which lesson

| The lesson asks to… | Use |
|---|---|
| define, or give the term | `rows` |
| list examples or signs | `collect` |
| compare or classify | `sort` |
| put in order | `order` |
| label a picture | `map` |
| measure or experiment | a machine such as `measure`, `balance`, `pump`, or a new one |
| explain why | `rows`, with reasons as answers |

---

## 8. Adding new things

### A 3D object: `thing()` in `shapes.js`

Add a function to the list. `a(geometry, material, x, y, z)` adds a piece. Keep it about 1 unit in radius, centred on 0.

```js
drop(){a(new T.SphereGeometry(.7,24,18),mat(0x3aa7ff),0,-.25,0);
       a(new T.ConeGeometry(.62,1.1,24),mat(0x3aa7ff),0,.6,0);},
```

### A drawing: `DRAW` in `shapes.js`

A function that draws in a 512 × 400 box with the helpers `el` (ellipse), `ln` (line) and `sh` (path). It works both as a question picture and as an `order` card.

### A giant floor picture: `MAPS` in `shapes.js`

```js
soil:{w:24,h:13.4, parts:[ [id, name, colour, [svg paths], [x,y] of the label, fact], … ], extra(g){ /* decoration */ }}
```

Units are metres. Parts are tested first to last, so put small parts that lie on top first. The label point **must lie inside its part**, because the test robot walks to it. Make every part at least about 1 metre wide.

### A new machine: a method in `Course`, `worlds.js`

```js
mything(s,a){
  const[y,z]=this.arena(20,17);                 // a floor; y is its height, z its middle
  let n=0;
  const ask=()=>this.say('…',`${ar(n)} مِنْ ٣`);  // question and counter
  s.start=()=>{this.view=.4;this.up=1.4;ask();}; // camera tilt, how high it looks
  const hit=this.button('…',x,y,z1,0x2fa65a);    // or this.press(x,z,y)
  this.every(dt=>{ if(s.over)return;
    if(hit()){ n++; ask(); if(n===3) this.won(s,'…'); } });   // right
    // wrong: this.oops('why');   for the parent page: this.game.stat(this.id,ok,{},{text})
  s.sol=()=>[x,y,z1];                           // where to walk next: the robot needs this
}
```

- `say` prompt, `won` finish and open the way, `oops` a miss with its reason, `put` add an object, `slab`/`disc`/`block` solid ground, `every` run each frame, `game.carry(m)` hold something, `game.toast(text,1)` a green message.
- If something can be carried, set `s.g.userData.leave` to put it back when the player falls.
- Big objects that stand on the way out must disappear after winning: give them `userData.free={dispose(){}}`, and `s.keep` is the delay in milliseconds.
- Add the kind's name to the robot's list in `jump-kit/test/bot.js`.

### Useful numbers

Path runs towards −z, x is left and right. Speed 7.4, jump 11.2, gravity 28: a jump is about 2.2 high and 5.9 long, so keep gaps clearly shorter. Platforms are at the same height. Camera tilt `view`: .26 for tall things, .36 normal, .95 for floor pictures. The spin bar speed is `a+=dt*.62` in earth and matter, still `.8` in shapes and science.

---

## 9. Making a new game, step by step

1. **Read every page.** List the facts and what a test would ask. Note missing pages and tell the owner.
2. **Plan 5 or 6 worlds**, one per lesson or topic, each 5 to 8 parts with one special thing to do.
3. **Copy** `matter-jump` to a new folder, for example `plants-jump`.
4. **Change the identity:**
   - `js/main.js`: `KEY='plants-obby-1'`. It must be new, or the games overwrite each other's progress.
   - `index.html`: `<title>`, the `claude:search` line, `<h1>`, the subtitle.
   - For older grades: remove the tashkeel from the fixed messages in `worlds.js`, `main.js` and `index.html`. `earth-jump` already has them that way.
5. **Write `data.js`.** Remove what the new game does not use.
6. **Add things, drawings and machines** the lesson needs. Change the six pedestals in `Plaza` (`worlds.js`).
7. **Test** (next section), look at the pictures and fix.
8. **Show it privately**, with a short table of the worlds and what still needs checking.
9. **Only after a clear yes, publish** (section 11). A yes for one game is not a yes for the next.

---

## 10. Testing

The robot in `jump-kit/test` really walks and jumps through a world, answers everything and takes pictures. It needs Node and Playwright with Chromium. Claude cloud sessions have both. Elsewhere: `npm i playwright && npx playwright install chromium`. The contact sheet needs Python with Pillow.

```bash
cd jump-kit/test
bash all.sh matter-jump /tmp/out                      # every world of a game, three at a time
GAME=matter-jump PORT=8201 node bot.js m3 /tmp/out    # one world; add  p  for an upright phone
GAME=matter-jump PORT=8202 node ui.js /tmp/out p      # menus, shop, tower, wrong answers, touch stick, saving
GAME=matter-jump PORT=8203 node look.js /tmp/out l m2:0 m3:4   # pictures of single parts; l sideways, p upright
python3 sheet.py /tmp/sheet.png 800 384 2 /tmp/out/m3-0rows /tmp/out/m3-4measure   # several pictures on one sheet
```

- Use a different `PORT` for each command that runs at the same time.
- Success is `END true` in every world. `STUCK` or `PAD MISSED` means that a part cannot be finished.
- `miss` should be 0, or 1 now and then in `collect` (the robot brushes a wrong thing on its way). Falls in `spin` are normal for the robot.
- `ui.js` must end with `errs 0`.
- **Then look at the pictures.** The robot does not notice bad layout. Check that no sign hides behind another, the question bar covers nothing, text fits, and things look like what they are. Check upright and sideways phone.
- The robot is not a child. Difficulty, thumb controls, speed on a real phone and the Arabic voice need a real try.

In the browser console: `__go('m3',true)` opens a world, `__game.coin(200)` gives coins, `__game.save` shows the progress.

### Problems we met, so you can skip them

| Problem | Answer |
|---|---|
| Signs in the back row hide behind the front row | Raise the back row, or shift it sideways |
| Camera ends up inside a big object after winning | Hide it when the player reaches it (`measure` does this) |
| Player stands in front of the middle answer | Put signs higher (`y+2.4`) |
| A solid object blocks the way to the next part | Use `put`, not `block`, or lift it above the road |
| "٤/١" is unclear in Arabic | Write «١ من ٤» |
| Curves go wrong when an SVG path with arcs is mirrored | Write the mirrored path by hand |
| Numbers too small on a drawing | Label every second mark, in large type |
| Wide floor pictures do not fit an upright phone | Tell the owner to turn the phone sideways |

---

## 11. Showing and publishing

**Private preview:** publish the game folder's files as a claude.ai artifact (plain page, no bundling, `index.html` first). It starts private to the owner.

**Public games page:**

1. Picture: `GAME=plants-jump node card.js <world> <part> ../../plants-jump/card.jpg`. Choose the part that shows the special thing.
2. In the game's `index.html`, keep these inside `<head>`: `<meta name="robots" content="noindex"><link rel="icon" href="../icon.png">`.
3. Top `index.html`: copy one `<a href="…-jump/">…</a>` card, place it after the last learning game, change folder, picture, name and one line of description.
4. `README.md`: one line in the list and one in the credits.
5. Check: `GAME=plants-jump node page.js /tmp/page.png` opens the page, clicks the card and starts the game.
6. Commit and push to `main`. GitHub Pages updates by itself in a minute or so. The check named `deploy` on the commit shows when it is done.

**If the push is refused (403):** the owner links GitHub at https://claude.ai/connect-github, and the Claude GitHub App must be installed on the `games` repository: https://github.com/apps/claude/installations/select_target. Both were needed the first time. Starting the session with the `games` repository selected is the easiest way.

**Changing a published game:** never change its `KEY` or its world ids. Children would lose their stars and coins. Changing the order of the parts can move a half-finished world to a different place, which is harmless.

---

## 12. Not done yet

- No game has been confirmed on a real phone or with a child in these notes. Ask the owner how it went.
- The spin bar in `shapes-jump` and `science-jump` is still the faster one (`.8`). Slow it to `.62` if a child finds it hard.
- Lesson pages that were not in the photos: 7‑4 (pp. 150–151) for `shapes-jump`, and pp. 73–75 for `matter-jump`.
- `earth-jump` says «بيضة» for the locust's egg. The review sheet says «بويضة».
- Single player only. There is no online play.
- Ideas that would suit a daily recap: a short daily mode (about ten questions, starting with the ones missed before, using the saved `stat.mix`), and printing the wrong answers for the parent.

---

## 13. Credits to keep

three.js (MIT, `lib/three-LICENSE.txt`) and Baloo Bhaijaan 2 (SIL Open Font License, `fonts/OFL.txt`). Keep both licence files in every copy. All code, drawings, sounds and music in the jump games are our own, written with Claude.
