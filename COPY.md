# Copy these games

[اقرأ هذه الصفحة بالعربية](COPY.ar.md)

You may play, copy, change and share these games, also in a school or a business. Keep the credit (see [What you may do](#what-you-may-do)).
You need no programming for steps 1 to 3.

## 1. Just share the link

Send **https://abuali129.github.io/games/** to anyone or the link of one game, such as `https://abuali129.github.io/games/salsal/`.
It works on phones, tablets and computers. Each player's progress stays on their own device.

## 2. Put your own copy online (free)

1. Make a free GitHub account and sign in.
2. Open https://github.com/abuali129/games and press **Fork**, then **Create fork**.
3. In your copy, open **Settings**, then **Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, then the branch **main** and the folder **/ (root)**. Press **Save**.
5. Wait a few minutes. Your games are at `https://YOUR-NAME.github.io/games/`.

To leave a game out, delete its folder and its card in the top `index.html`.

## 3. Play without the internet

1. On https://github.com/abuali129/games press **Code**, then **Download ZIP**, and unpack it.
2. Open the folder of a game and double-click its `index.html`.

The four Jump games do not start with a double-click. They need a small web server on your computer. With [Python](https://www.python.org) installed, open a terminal in the unpacked folder and run:

```
python -m http.server 8000
```

Then open http://localhost:8000 in the browser. All the games work this way.

## 4. Change a game

There is nothing to build: edit a file, save it, reload the page.

| I want to change | Look in |
|---|---|
| Questions and words of a Jump game | `js/data.js` in `shapes-jump`, `science-jump`, `earth-jump` or `matter-jump` |
| Speed, hearts and difficulty | `config.js` in `lost-temple`, `no-sky`, `rolling-lab` or `salsal` |
| Places, enemies and story of those four | the files in their `js` folder |
| Music | the MP3 files in the game's `music` folder: keep the same file names |
| Drag racing | `meridian-quarter/index.html`, the easiest of the one-file games to read |
| Shardfall Isle, Kiln Tyrant, Scrapline | their `index.html`: everything is packed into one big file, so this is harder |
| Mountain King | the author's own project: https://github.com/StarKnightt/mountain-king |

The Blender scripts and the test programs of the big games are not in this repository.

## 5. Make a new game for your own lesson

The Jump games are made to be copied. [`jump-kit/HANDOVER.md`](jump-kit/HANDOVER.md) explains the design rules, the files, and every step.

With an AI helper that can edit files (these games were written with Claude):

1. Make your own copy first (step 2).
2. Give the helper your copy, your lesson pages, and this request:

> Read `jump-kit/HANDOVER.md` in this repository first and follow it. Make a new jumping game for the lesson I attached, in the same style as `matter-jump`, in its own folder. Let me try it before you add it to the games page.

3. Check every question and answer yourself before children play it.

Do not put names of children, teachers or schools in a public copy.

## What you may do

The work made for this repository is under the [MIT licence](LICENSE): use it, change it, share it, even sell it. In return, keep the `LICENSE` file with your copy. A line like this in your credits is enough for players to see:

> Based on the games by abuali129, https://github.com/abuali129/games (MIT)

Some parts were made by others and **keep their own rules**:

| Part | Rule |
|---|---|
| Mountain King | By Prasenjit (StarKnightt), MIT. Keep `mountain-king/LICENSE.txt` and the author's name. |
| three.js | MIT. Keep the `three-LICENSE.txt` files and `THREE-LICENSE.txt`. |
| Sand, ice and dust effects in `lost-temple/js/vfx.js` | MIT. Keep the notice at the top of the file. |
| Baloo Bhaijaan 2 font | SIL Open Font License. Keep `OFL.txt`; the font may not be sold by itself. |
| The soldier in Scrapline | An Adobe Mixamo character, **not** covered by our licence. Do not take it out and share it as a file. Before publishing your own Scrapline, read Adobe's Mixamo terms, or replace the soldier or leave the game out. |
| Music | AI-generated with ACE Music. Keep that credit, and do not use the tracks to train other AI models. |
| Earshot sounds, and the CC0 sounds, sky photo and Mesh2Motion movements | Free to use. The sources are in the [credits](README.md#credits). |
| Lesson content | Some questions follow the wording of school books. Our licence covers our own work, not those books. |

The games come as they are, without any guarantee.
