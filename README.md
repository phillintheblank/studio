# laparoscape studio

A place for clinicians to make surgical simulations of their own from the laparoscape simulator, without writing
code, and to share them as a link. This is **Preview 0.2**: the *lesson builder*, in which a clinician makes an
anatomy lesson on the page and shares it, on top of the *player* and the file format of Preview 0.1. Remixing an
operation on the page comes next (see [Stages](#stages)).

**Try it:** https://phillintheblank.github.io/studio/ (a current Chrome, Edge, Safari or Firefox on a laptop or
desktop; a mouse is recommended and a trackpad works).

- The front page: *Make a lesson*, the simulator's seven cases, a short list of what is in the library, and *Open a
  recipe file*.
- The lesson builder: https://phillintheblank.github.io/studio/?make
- An example lesson: https://phillintheblank.github.io/studio/?r=community/ureter-at-hysterectomy
- An example remix of an operation: https://phillintheblank.github.io/studio/?r=community/ectopic-short-prompts

It is an early educational prototype with simplified anatomy and tissue behaviour. It has not been validated, it is
not an assessment, and it is not for patient care. The page sets no cookies and sends nothing anywhere. Nothing in
this repository is patient data, and none may be added.

## What it is

The studio's page **is the simulator**: the source of the MIGS Simulator
([phillintheblank/tlh](https://github.com/phillintheblank/tlh)) at its Build 2.2, copied here unmodified
(`engine/2.2/`), with the studio's own files joined to it. The studio never changes the simulator's code. What a
clinician makes is a **recipe**: a small text file that says which of the simulator's cases it is built on, gives
the maker's words, and makes choices from the simulator's own menu. A recipe holds no code and no pictures.

Two kinds of recipe exist so far:

- A **lesson** is built on the pelvic anatomy case. It is a list of stops in the maker's order. Each stop shows one
  of the simulator's 54 structures (or a fibroid or ovarian cyst the lesson adds to the pelvis), on a chosen side
  and in a chosen view, under the simulator's name and text or the maker's own. A lesson is played as a *Tour*,
  and its stops can be asked back with *Find it* and *Name it*.
- A **remix** is built on one of the six operations. It gives the operation a title, a summary and a case
  description of the maker's, and the maker's words for any step's title, name in the list, instructions and
  pearl. The steps themselves, their order, their rules, the instruments and the scoring are the simulator's.

### The lesson builder

*Make a lesson* on the front page, or *Make my own from this* on any lesson's card, opens the builder
(`?make` in the address). The page is then the lesson itself, held at the stop being worked on, with the builder's
panel beside the picture:

- **Stops.** Add one from the list of the simulator's structures (searchable, under its regions), or switch on
  *Add by clicking the picture* and click the structure. Put them in order with the arrows, take one out with the
  cross. A new lesson starts with one stop, the whole pelvis.
- **The stop in hand.** Its side (right, left, or both where the view shows both); a name, where to find it and why
  it matters, each showing the simulator's own words in grey until the maker writes theirs; and its view, from the
  simulator's sixteen. What is typed is on the picture and the learner's card a moment later.
- **Keep the picture as it is now.** Aim and advance the scope, move the uterus, press `P` where the peritoneum
  opens, then keep it: a learner arrives at that stop on a tour with the picture so, and can then move it.
- **More about the lesson.** A summary, an introduction, and fibroids (by FIGO type) and ovarian cysts to add to the
  pelvis, each of which can then be a stop.
- **See it as a learner** shows the lesson from its start sheet, as it will be met; *Back to building* returns.
- **Share** asks for the three things of [the content rule](#the-content-rule) to be ticked, then gives a link and a
  file. A change after that asks again.

The lesson being built is kept in the browser it is built in (one at a time), and nowhere else until it is shared.
A lesson made from another carries what it was made from, and by whom, on its card.

What a recipe cannot do, yet or ever: add a structure, an instrument or a step the simulator does not have, change
the order or the rules of an operation's steps, or bring in a picture, a video or a 3D model.

### Sharing

A recipe is shared three ways, none of which needs an account or a server:

- **In the library** of this repository (`docs/library/<tier>/<name>.json`), where it has a short address:
  `?r=<tier>/<name>`.
- **In a link.** The whole recipe is packed into the part of the address after the `#`, which a browser keeps to
  itself: the recipe is not sent to this site or stored by it. The example lesson makes a link of 1,023 characters
  and the example remix one of 1,172. Some email systems cut or rewrite links that long, which is why there is
  also:
- **As a file.** *Save it as a file* on a recipe's card saves it; *Open a recipe file* on the front page plays one.

### Tiers

A recipe's tier is **where it was loaded from**, not anything the recipe says of itself.

| Tier | What it means | How a recipe comes to be in it |
| --- | --- | --- |
| **Official** | Chosen by the library's editor | Kept in `docs/library/official/` |
| **Expert-reviewed** | Reviewed by a named surgeon other than its authors, with the date | Kept in `docs/library/reviewed/`, with its reviewers in the file |
| **Validated** | Has published evidence that it teaches what it sets out to | Kept in `docs/library/validated/`, with its citations in the file |
| **Community** | Not reviewed by laparoscape. Anyone can make one | Kept in `docs/library/community/`, or opened from a link or a file |

A recipe opened from a link or a file is always Community, and anything it says about reviewers or evidence is not
shown. Every recipe's card names its authors, its version and date, what it was based on and what was changed, and
the simulator build it plays on. The library's history is this repository's history.

The library so far holds two **examples** in the Community tier, made to show what a lesson and a remix are. Their
words are the simulator's own, selected and shortened.

### The content rule

Recipes are **text only**: no pictures, video or 3D models. Whoever shares a recipe is responsible for three
things: that it holds **no patient information** (a case description is fictional or fully de-identified), nothing
internal to an institution, and that they have the right to share what they wrote. The lesson builder asks for
each of the three to be ticked before it gives a link or a file, and asks again after any change. They are also
the condition for a recipe to be added to the library here.

## The recipe format

`laparoscape-recipe/2`, which is what the studio writes. Format 1 is read too: it is format 2 without a stop's
`look`, and a page kept from Preview 0.1 says of a format 2 recipe that it was made with a newer studio. A recipe is
a JSON file. Anything the format does not list is refused, with a sentence
saying what and where (`src/00-recipe-format.js` is the whole of it).

Every recipe:

| Part | | |
| --- | --- | --- |
| `format` | required | `"laparoscape-recipe/2"` (or `/1`) |
| `engine` | required | The simulator build it was made on: `"2.2"` |
| `kind`, `base` | required | `"lesson"` on `"anat"`, or `"remix"` on one of `"tlh"`, `"myo"`, `"ect"`, `"cyst"`, `"lsh"`, `"scp"` |
| `title` | required | Up to 120 characters |
| `authors` | required | A list of up to 8 names |
| `summary` | | Up to 240 characters |
| `version`, `updated` | | The maker's own version label; a date written `2026-12-31` |
| `basedOn` | | What it was made from: `title`, and optionally `by`, `version`, and `ref` (its address in the library) |
| `changes` | | What was changed, up to 600 characters |
| `review` | | A list of `{ "by", "date" }`. Shown only for a recipe in the library |
| `evidence` | | A list of `{ "citation", "doi" }`. Shown only for a recipe in the library |

A lesson also has:

| Part | | |
| --- | --- | --- |
| `intro` | | Up to 6 paragraphs, shown on the start sheet |
| `pathology` | | `{ "fibroids": [FIGO types "0" to "8", "2-5"], "cysts": ["simple", "dermoid", "endo"] }` to add to the pelvis. Shown on a tour only |
| `stops` | required | 1 to 80 stops. Each: `structure` (one of the simulator's 54 names, such as `"urbrim"`, or `"figo5"`, `"cystdermoid"` for a finding the lesson adds); and optionally `side` (`"R"` or `"L"`, for a structure there are two of), `view` (one of the simulator's views), `name`, `find` (up to 6 lines on where it is and how to know it), `why` (why it matters) and, in format 2, `look`: how the picture is set on arriving at the stop on a tour, where its maker changed it from the view's own: `pan` (two numbers: where the scope is aimed), `zoom` (how far it is advanced), `uterus` (`yaw`, `pitch`, `push`) and `pressP` (the `P` key pressed: the peritoneum put back, or a fibroid's see-through view changed) |

A remix also has:

| Part | | |
| --- | --- | --- |
| `brief` | | Up to 6 paragraphs: the case description |
| `steps` | | For any of the operation's steps, by the simulator's name for it (such as `"asp"`): `title`, `short` (its name in the list), `text` (up to 8 lines of instructions) and `pearl` |

The two examples in `docs/library/community/` are complete recipes to copy from.

**A recipe's words are only ever words.** Wherever they go on the page (the start sheet, the card, the list, the
messages on the picture, the choices, the log, the results) they are shown as the characters that were written:
a `<` or an `&` in a recipe cannot begin a tag. `test/steps/safety.mjs` plays recipes written to break out of the
page and checks that no element is made from them and nothing in them runs.

## Versions

Each version is kept as it was published, under `docs/v<number>/`, before the next one replaces it; `test/check.mjs`
holds each to its checksum.

| Version | Added | Removed | Try it |
| --- | --- | --- | --- |
| Preview 0.2 | **The lesson builder** (`?make`): a new lesson of one stop, or one made from any lesson (*Make my own from this*), which then says on its card what it was made from. Stops added from the list of the simulator's structures or by clicking the picture, ordered, taken out, given a side, one of the simulator's sixteen views (offered by name), and a name and text of the maker's, with the picture and the learner's card following as it is typed. Fibroids and cysts added to the pelvis. **The picture kept as its maker left it** at a stop (the scope, the uterus, the peritoneum). *See it as a learner*. **Sharing only after the three confirmations** of the content rule, as a link and as a file, dated, with a version. The draft kept in the browser. **Format 2** of the recipe (a stop's `look`); format 1 is still read. *Make a lesson* on the front page | The words "player" from the page's label. Nothing else | [Preview 0.2](https://phillintheblank.github.io/studio/) |
| Preview 0.1 | **The player and the recipe format.** The studio's page: the simulator's Build 2.2, every case, mouse only, with Auto depth on to start. **Recipes** (`laparoscape-recipe/1`): lessons on the pelvic anatomy case and remixes of the six operations, read strictly and refused in words when they are not right. **Three ways to open one:** from the library by a short address, from a link that carries the whole recipe, and from a file. **A recipe's card:** its tier, authors, version, what it was based on and what was changed, with *Copy a link to this*, *Save it as a file* and *All simulations*. **Four tiers**, decided by where a recipe was loaded from. **A front page** that lists the library. **Two examples** in the library. Settings saved under the studio's own names, so that the simulator at the same web address keeps its own | From the simulator's page as copied: hand control (its switch, its panel, its calibration sheet, its camera code and the *Begin with hand control* button), by leaving its file out and cutting its parts from the page template as the page is built. Nothing of the simulator's source is changed | [Preview 0.1](https://phillintheblank.github.io/studio/v0.1/) |

### Code size

Tracked, with no target. *Source* is the lines of `src/`, `build.mjs` and `tools/`; *tests* the lines of `test/`;
*page* the size of `docs/index.html`; *engine* the lines of the simulator's files in `engine/`, which are not the
studio's to change.

| Version | Source | Tests | Page | Engine |
| --- | --- | --- | --- | --- |
| Preview 0.2 | 722 | 644 | 740 KB | 7,052 |
| Preview 0.1 | 462 | 465 | 711 KB | 7,052 |

## Stages

0. **The player and the format** (Preview 0.1, done).
1. **The lesson builder** (this preview). What is still to come in it: questions of the maker's own for *Name it*,
   and headings of the maker's own in the list of stops. Then a colleague builds and shares a lesson unaided,
   which is the test of it.
2. **Remix an operation** on the page: the case description, each step's words, the settings.
3. **Build with your own AI:** *Copy for my AI* and *Paste from my AI*, for any assistant.
4. **The library:** a gallery with its tiers, attribution and versions, and a way to submit to it.

Later, each needing a decision: short links and accounts, an MCP server, a built-in AI, pictures or 3D models,
new kinds of step and other specialties.

## Working on it

```
node build.mjs          # src/ + engine/2.2/ -> docs/index.html, and docs/library/index.json from the library's recipes
node test/check.mjs     # checks that need no browser
node test/run.mjs       # those, then the browser tests (needs the playwright package and Chrome; see test/shot.mjs)
```

Building needs Node and nothing else: there is nothing to install. `docs/` is what GitHub Pages serves and is
committed with the source that built it.

| Where | What |
| --- | --- |
| `engine/2.2/` | The simulator's source at Build 2.2, unmodified: every file of its `src/js` except hand control, its own stand-in for hand control, and its page template. `ENGINE.json` names the commit and holds a checksum of each file. **Never edited here.** A newer build is taken with `node tools/engine.mjs <a checkout of tlh> <build> <its checkpoint branch>` |
| `src/00-recipe-format.js` | The recipe format: what a recipe may hold, how its words are made safe to show, how it is packed into a link |
| `src/00-s-first.js` | What is settled before the simulator's files run: the studio's own names for saved settings, and which recipe the address asks for |
| `src/08-mouse.js` | Mouse only, and Auto depth on to start |
| `src/08s-recipe.js` | Applying a recipe to its case, after checking every name in it against the simulator's menu. A lesson is set by a function (`lessonSet`), which the builder calls again whenever the draft changes |
| `src/09s-studio.js` | The studio's part of the page: a recipe's card, the tiers, the front page's list, opening and saving |
| `src/09t-make.js` | The lesson builder: its panel, the draft, and the draft given to the anatomy case each time it changes |
| `src/studio.css` | Its styles |
| `build.mjs` | Joins the engine's files and the studio's in name order into one script inside the engine's template, and cuts hand control's parts out of the template. Each cut is checked to find exactly what it expects, so a new engine build that moves any of it stops the build |
| `docs/library/` | The library: `<tier>/<name>.json`, and `index.json`, which the build makes from them |
| `test/` | `check.mjs` (no browser), `steps/*.mjs` (in a headless browser, through `shot.mjs`), `run.mjs` (all of them), `engine.mjs` (the simulator's own tests, run against the studio's page) |

The studio's files reach into the simulator in a few named places and nowhere else: a case's words (`name`,
`sub`, `brief`, a step's `title`, `short`, `text`, `pearl`), the anatomy case's start-sheet choices, list of stops
result line and keys, the stop-maker `axStep`, a stop's `enter`, `tick` and `click`, the scope's `CAM.pan` and
`CAM.userIns`, and the flags `noHands` and `DEPTH.auto`. The builder also reads the simulator's lists (`AXS`, `AXV`,
`AX.FIGO`, `AX.CYSTS`) to offer them.

### What the studio would ask of the simulator

The studio changes nothing in the simulator, so it works round three things that a small change there would make
unnecessary. None is urgent.

- A mouse-only switch. Without one, the page keeps a hidden *Begin with hand control* button that the simulator's
  code looks up, and four empty functions that its test hooks name (`src/08-mouse.js`).
- A list of stops handed to the anatomy case. Without one, `lessonBuild` repeats four lines of the simulator's own
  ordering and choice of wrong names for *Name it*.
- A structure's words given per stop. Without that, a structure "wears" a lesson's words while its stop is in
  hand and is put back afterwards (`lessonWear`).
- The structure under a click, and names for the views. The simulator gives the name of what is clicked, not the
  structure, so the builder repeats one line of how it tells the side; and the views have no names of their own
  there, so the builder has sixteen (`VIEW_NAMES`), which are the studio's wording.

## Testing

`node test/run.mjs` runs everything of the studio's own: at Preview 0.2, 138 checks in 7 tests, all passing. `check`
(24, no browser): the engine is the copy it says it is, the built page is what the source builds, nothing of hand
control is in it, the version kept from before is as it was published, and the format accepts and refuses what it
should. `home` (14): the front page, mouse only, settings under the studio's own names, addresses that name no
recipe, opening a file. `lesson` (26) and `remix` (9): the two examples, played. `safety` (11): recipes written to
break out of the page, and recipes that name what the simulator does not have. `tiers` (9): a recipe in each tier,
on a copy of the site made for the test. `make` (45): the lesson builder, from *Make a lesson* to a shared link
that plays.

`TLH=<a checkout of tlh at the engine's commit> node test/engine.mjs` runs **the simulator's own tests** against the
studio's page with no recipe, to see that it is still the simulator. At Previews 0.1 and 0.2 alike: 15 of the engine's tests (454 checks) and eight play-throughs by its scripted player (the six operations with Auto depth, the hysterectomy in manual depth, and the example remix), which all end at 100. On the page as published 427 checks pass and 27 fail, every one for one of two intended differences: nine look for a setting saved under the simulator's name, where the studio saves under its own, and eighteen are the one test (`free`) that takes manual depth as the start, where the studio starts with Auto depth on. `PLAIN=1` runs the tests on a copy of the page with those two things put back: the nine tests that had a failing check then pass whole (274 checks), so all 454 pass one way or the other. The engine's tests of hand control, the review site and the lab are left out: the studio's page has none of those. (For Preview 0.2 they were run on the page as it was one line of styling before it was published: the colour of the lettering on *Make a lesson*.)

## Limits of this preview

- The builder makes lessons. A remix of an operation is still written as a file, by hand or by an AI assistant
  given this README.
- Questions of the maker's own, and headings of the maker's own in the list of stops, are not in the builder yet.
  *Name it* asks the name of every stop.
- A lesson being built is kept in one browser, one lesson at a time. Saving it as a file is the way to move it or
  to keep several.
- A picture kept for a stop is used on a tour; the tests show the view's own picture, so as not to give the
  answer away.
- A name the maker gives a structure that there are two of is shown after "Right" or "Left" with its first letter
  made small, as the simulator does with its own names.
- A lesson's findings (fibroids, cysts) are in the pelvis on a tour only, as in the simulator, and are left out of
  its tests.
- A lesson's list of stops is headed by the simulator's regions, which repeat when a lesson's order crosses them.
- With *Labels* on or the pointer over a structure, names other than the stop's own are the simulator's.
- A recipe plays on the simulator build it was made on. This page plays Build 2.2 only; when the studio takes a
  newer build, this one is kept as it is for the recipes made on it.
- Links that carry a recipe are long (about 1,000 to 5,000 characters).
- Opening the front page after playing a recipe shows the case that recipe was built on, not the one last chosen
  there.
- Played with a mouse or trackpad on a computer. It is not laid out for phones.
- **No licence has been chosen** for this code or for the library's content.

## Third-party software

`docs/vendor/three.module.min.js` is three.js r187, MIT licensed: see [NOTICE.md](NOTICE.md).
