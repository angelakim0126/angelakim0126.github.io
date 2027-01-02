# angelakim0126.github.io

User-level GitHub Pages site — serves at https://angelakim0126.github.io/

Landing page for personal projects I've built with Claude for my kids:

- 🎨 [Wings of Fire Coloring](https://angelakim0126.github.io/wings-of-fire-coloring/) — for Iris
- 🐉 [Dragon Math Quest](https://angelakim0126.github.io/dragon-math-quest/) — for Iris
- 🦄 [Iris's Pi Quest](https://angelakim0126.github.io/pi-iris/) — for Iris
- 🦁 [Lion King Math Quest](https://angelakim0126.github.io/lion-king-math/) — for Iris
- ⌨️ [Isa's Typing Quest](https://angelakim0126.github.io/typing-quest/) — for Iris (touch-typing practice, starring her dragon Isa)
- 🐾 [Animal World](https://angelakim0126.github.io/animal-world/) — for Iris (she designed it: explore, mark territory, battle, and a book of animal facts)
- π [Pi Digits Challenge](https://angelakim0126.github.io/pi/) — for George
- ⏱️ [MATHCOUNTS Prep](https://angelakim0126.github.io/mathcounts/) — for George (countdown matches, timed past tests, missed-problem list)
- 🖍️ [Family Game Hub](https://angelakim0126.github.io/family/) — for Iris and George together (Word Guess and Word Trails, for restaurants and car rides)
- 🔴 [Iris's Secret Pokemon Quest](https://angelakim0126.github.io/pokemon-quest/) — for Iris (learn → quiz → battle, all 1025 Pokemon)

### Iris's Secret Pokemon Quest

Linked from the landing page, and gated by a secret word that it asks for on every load.
(It started out unlinked, on the grounds that Iris wanted it secret from her brother — she
asked for the card later. He can see the card exists; he just can't get in.)

- Secret word: `Dratini` (case doesn't matter). Stored only as a scrambled hash in
  `pokemon-quest/game.js`, so it isn't sitting in the source in plain text.
- Mom's spare key, if she ever forgets it: `momrules`.
- She can change her own word from the "Change my secret word" link on the home screen.
- It's a friendly lock, not real security — anyone determined could read the code. It's there
  to keep a little brother out.

Pictures come from PokeAPI's official-artwork sprites, with hand-drawn SVG fallbacks
(`pokemon-quest/art.js`) that appear automatically if there's no internet.

**Where the Pokemon data comes from**

- `pokedex.js` + `dex-more-*.js` — 166 hand-written entries with abilities and facts in
  kid language, and proper hand-drawn art. These take priority.
- `dex-all.js` — generated, all 1025 Pokemon so there are no gaps in the numbers.
  Don't hand-edit it. Regenerate with `node pokemon-quest/fetch-dex.js`, which pulls
  stats, types, abilities, Pokedex text, learnsets and evolution lines from PokeAPI
  (responses are cached under the scratch dir, so re-runs are cheap).

### Animal World

Iris drew the design on one sheet of paper: a door from Isa's Mountain, a section with levels
1 to 6, roaming among other animals, a battle screen, marking territories, and a book of
"things about" the animals. Her rules: your pride stays the same while every level is a new
place, and each animal has its own moves and its own things to steal.

- `animals.js`: the 57 animals (facts, moves, what they steal, photo credits) and the 48 places. `zoo: true`
  means it is on the San Diego Zoo's own animal list (zoo.sandiegozoo.org/animals, checked January 2027).
  To add an animal, add one entry here.
- Exploring works like clans in an animal adventure book (Iris's idea): name your clan, clear the
  fog, discover special places, carry food home to camp, and mark borders with scent. Scent fades
  (`FADE` in `game.js`), so you go on patrol to renew it. Rival clans sneak in where it is weak
  and turn back where it is strong.
- Hunting: prey hears you walking, so press Stalk to creep up and then Pounce (Shift key). Food that
  grows is simply gathered. Wounds last after a battle; healing herbs and the medicine animal at
  camp fix them. Once in every place the full moon rises, fighting stops, and the clans meet at the
  Meeting Stones, where you can ask for secrets, show your strength, or make a friend.
- The Moonstone (Iris's idea): after the full moon, the medicine animal asks you to walk her to the
  Moonstone. The Star Ancestors speak in a riddle, she carries it home, and the leader asks what it
  means. Then your clan has to solve the problem (a lost little one, a sick clan, a storm, a hungry
  neighbor, two angry clans). Some problems need all the clans together: a giant stranger, who can
  come back in a later level, or a giant rock. `startQuest()` and `stepQuest()` in `game.js`.
- Names grow like in a clan story (Iris's idea): she picks the first part, and the ending changes at a
  ceremony on the High Rock after places 1, 2 (she picks the warrior ending), 5 (deputy) and 6 (-star).
  Endings for each section are `GROW` in `stories.js`. The High Rock stands at camp and at the Meeting Stones.
- A gathering has five parts: everyone arrives, each leader speaks from the High Rock, our turn, walking
  around and talking, and a special event.
- The special event changes every time: news, a story, a jump contest, a quarrel to settle,
  naming a new warrior, or a promise. All the words are in `stories.js`.
- The clan (`kinOf()` in `game.js`): more animals of your own kind, with names and different coats (`COATS` in
  `art.js`). They live at camp and say things when you walk by. One more joins after every place you win.
- Bad guys (Iris's idea): one each in places 2, 4 and 6 (`darkOf()`, `startBad()`). When they die, no star comes for
  them and their shadows sink into the Dark Forest. Names and words are `BADNAMES`, `BADPOOL` and `BAD` in `stories.js`.
- The Dark Forest's own clan: 14 more shadows (`army` in `darkOf()`, names in `SHADOWNAMES`). Two or three sneak into
  places 3 to 6 (`addShades()`, `stepShades()`); they stay off land you marked. Beaten ones stay gone.
- Death (Iris's idea, told gently and without blood): `farewell()`. Clanmates die by chance: the place, the clanmate and
  the story (`DEATHS`, `BRAVE` in `stories.js`) are all random, but at least 3 (`MIN_GONE`) in every adventure of every
  section. `rollGone()` shares them out over the places, and the Dark Forest makes up for any that are missing. The old
  leader always dies of old age after place 6. The dead are kept in `S.stars` and speak at the Moonstone.
- Leaders have nine lives (`livesOf()`). Losing a battle costs one. When the last one is gone the
  leader dies (`lastLife()`), and the player picks a clanmate to go on as (`chooseHeir()`), with that coat and nine new lives.
- Number 7, the Dark Forest (`startDark()`): four other clans join, they beat the three shadows, and together
  they destroy the forest with light. She can leave and come back; it remembers how far she got.
- After that, "Start a new adventure" plays the mountain again with the same animal and clan,
  but new neighbors and problems. Finished places can be played again any time.
- The secret journey (Iris's idea): after 3 places, four leaders meet in secret and each whispers one sign
  of a key and a clue about its place. One friend from every clan comes along through three faraway lands
  (`TREK`), with a few adventures in each (`EVENTS`). At the gate she puts the four signs in order
  (`makeKey()` always makes clues with exactly one answer), names the new land, and gets three more places
  (`FAR`). All of these are in `game.js`; the words are in `stories.js`. She can rest between lands.
- `sound.js`: all music, animal voices and sound effects, made in the browser. No audio files.
- Art, in the "real nature" style Iris picked: `art/` holds small painted pictures of every animal pose
  and plant, and `sprites.js` lists them. They are made by the scripts in `tools/`, so don't edit
  them by hand: change `tools/beasts-a.js`, `beasts-b.js` or `scene.js`, then run `tools/bake.py`.
- `art.js`: shows those pictures and paints the ground, sky and mist. `battle.js`: battle rules. `game.js`: everything else.
- `quiz.js`: the question on the side of every book page (Iris's idea), three for each animal. All
  three right earns that animal's star. If you change a fact in `animals.js`, check its questions too.
- `math.js`: the brain break. Every 5 minutes of play, one puzzle in the style of AoPS / Beast
  Academy level 3 has to be solved to keep playing. They are short stories with easy numbers, with no
  "how many ways" counting puzzles, and a hint button. A wrong answer gives a hint; three wrong
  answers show the solution and give a new puzzle. It gets harder or easier to match her.
  To change how often it appears, edit `BREAK_MS` near the top of `game.js`.
- Progress and the 5-minute clock are saved in the browser, so reloading does not skip the math.
- Photos load from Wikimedia Commons, with the photographer credited on each page. Without
  internet, the book shows the drawing instead.
- Fonts (Andika, Patrick Hand) are under the SIL Open Font License; see `animal-world/fonts/`.

### MATHCOUNTS Prep

Linked from George's Game Hub. Three tabs:

- **Countdown**: against the computer, or Iris / Mom / Dad / a friend on one screen. Each side gets
  its own question level (Iris: Kangaroo grade 2; Mom and Dad: Warm-up, Chapter or State).
  Question types live in `mathcounts/questions.js` and make fresh numbers every time. After
  changing any, run `node mathcounts/check.js`, which solves each one a second way.
- **Past tests**: timers and answer sheets. Problems are not stored here, only links to the official
  booklets on mathcounts.org, answers, and a short description of each skill (`tests.js`).
  2024 to 2026 grade themselves. 2022 and 2023 link to the official key.
- **Play music** (`music.js`): plays a pasted YouTube or YouTube Music link in YouTube's player. Links are saved in the browser.
- **Missed**: saved in the browser. "Copy" moves the list to a private Claude page that writes similar
  questions. That page uses its own copies of `tests.js` and `questions.js`, so update both together.

### Family Game Hub

Two word games for a shared phone: Word Guess (six tries) and Word Trails (connect the letters).
Linked from the bottom of both kids' hubs. Works offline after the first visit.

- Topics: Iris gets everyday words and Pokemon. George gets harder everyday words and his Science
  Olympiad events (Remote Sensing, Solar System, Circuit Lab). Team puzzles mix Pokemon and science.
- Limits: one daily puzzle per game and topic, then a few bonus puzzles and races. Change
  `BONUS_PER_DAY` and `RACES_PER_DAY` at the top of `family/app.js`.
- Everyone sees the same daily puzzle on any phone. Progress, streaks and race wins are saved
  only in the browser of the phone they were played on.
- Word lists and themes: `family/tools/words-everyday.js`, `words-science.js` and `themes.js`.
  After changing one, run `node family/tools/build.js` (about two minutes). It checks every board.
  Pokemon clues come from the Pokemon Quest data. Don't edit `family/data/` by hand.
- After changing anything in `family/`, raise `VERSION` in `family/sw.js`, or phones keep the old copy.
- Font: Grandstander (SIL Open Font License). Accepted words: SCOWL. Licenses are in the folder.
