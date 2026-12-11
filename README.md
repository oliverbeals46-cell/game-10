# Hallow Heads

A creepy 2D **obby** (obstacle-course platformer). No Halloween, just dark and scary. You play a little hooded wanderer whose **head** can be swapped. Buy creepy heads with the souls you earn. Run, jump, double jump and dash through each level to reach the glowing finish portal.

## Play

No build step is needed. It's plain HTML, CSS and JavaScript.

- Open `index.html` in a browser, **or**
- serve the folder with `python3 -m http.server` and visit http://localhost:8000

## Controls

| Action | Keys |
| --- | --- |
| Move | ← / → (or A / D) |
| Jump (hold for higher) | ↑ (or Space / Z) |
| Double jump | Press ↑ again in the air |
| Fall faster / drop through rafts | ↓ (or S) |
| Attack | X (or J). Hold ↑/↓ while attacking to aim up/down |
| Pogo bounce | Down-attack a monster or spikes while in the air |
| Dash | C (or Shift / K) |
| Wisp Bolt (unlocks after Level 20) | V (or L) |
| Spin Slash (unlocks after Level 40) | B (or N) |
| Ground Slam (unlocks after Level 60) | G (or H) |
| Phantom Dash (unlocks after Level 80) | Q |
| Spirit Swarm (unlocks after Level 100) | E |
| Pause / Mute | Esc or P / M |

## Rules

- **Infinite health.** Spikes, lava, fire **and touching any monster** kill you instantly (every level), and you respawn at your last **checkpoint** (numbered flags that turn green).
- The **top-right** shows your death count, your time for the level, and your **best time** for that level.
- **Signs** (the `?` posts) explain every obstacle and attack. Every level must have them.
- **Shards** are glowing crystals to collect in every level (small = 1, big purple = 5, monsters drop 3). Spend them on heads in the Heads Shop.
- **No wall climbing.** If you miss a jump, only your double jump can save you.
- **No Halloween anywhere.** Everything is creepy and scary instead.

## Saving (never lose progress)

Progress saves automatically in the player's browser: shards, heads, cleared levels, best times, and **where you are inside a level** (continue from your last checkpoint after closing the tab).

Rules for every future update (see `js/save.js`):
- The save key never changes, and updates only **add** or **convert** data, never delete it.
- New levels and new shop heads just add entries, so existing saves keep working.
- Every save also writes a backup copy. A damaged save falls back to the backup.

Saves live in each browser, so a different computer or a private/incognito window starts fresh.

## The twist (Levels 21+)

Beating the Frozen Widow cracks the ice and you fall underground. From then on every level has a ceiling with **falling hazards** (they shake, then drop when you run under them) and a **chase**: something huge comes after you and you must keep running and jumping until it smashes into the wall. Getting caught = death (back to the checkpoint right before the chase).

New attack after Level 40: **Spin Slash** (B), the sword spins all the way around you. After Level 60: **Ground Slam** (G), shockwaves roll both ways along the ground. After Level 80: **Phantom Dash** (Q), a long ghostly dash straight through monsters and bullets that hurts every monster you pass. After Level 100: **Spirit Swarm** (E), five ghostly spirits that hunt down the closest monsters.

## Level plan

- Levels are just numbered (Level 1, 2, 3...). There are no separate named worlds.
- **Levels get progressively harder.** `difficultyForLevel()` in `js/themes.js` speeds up rafts, fire bars, crumbling stones and monsters with each level number. New levels should also use smaller platforms, longer combos of obstacles and fewer checkpoints as the numbers go up.
- **Every 10 levels** the game changes: a new colour scheme and setting (same realistic, scary style), new mini enemies that match it, and a **boss on Level 10, 20, 30...** See `js/themes.js`.
- Inside each group of 10, every level is a little different (moon position, fog, tint) so no two look the same.
- **One new attack every 20 levels** (Level 20, 40, ...), each one helpful against the next boss. The first is the Wisp Bolt (`ATTACKS` in `js/themes.js`).
- **Music plays only in boss fights.** There are sound effects for footsteps, jumping, double jump, wall-jump, dash, attacks and every unlockable attack.

| Levels | Look | Mini enemies | Boss |
| --- | --- | --- | --- |
| 1–10 | Haunted graveyard & dead forest, pale moon | Grave Mite, Vesper Bat, Skitter Skull | The Grave Warden (L10) |
| 11–20 | Frozen forest: snow, ice spikes, freezing water, blue ghost-fire | Frost Mite, Ice Wisp, Snow Skull | The Frozen Widow (L20) |
| 21–30 | **Deep cave**: stalagmites, glowing crystals, **falling stalactites**, a rolling **boulder chase** | Rock Crawler, Cave Bat, Pebble Imp | **The Troll** (L30) |
| 31–40 | Clockwork crypt: falling gears, a grinding **gear-wall chase** | Gear Spider, Chain Ghoul, Tick-Tock Skull | The Grandfather Clock (L40) |
| 41–50 | Burning cathedral: falling chandeliers, a **wall-of-fire chase** | Ash Crawler, Ember Bat, Cinder Skull | The Hollow Saint (L50) |
| 51–60 | The Void: falling void shards, the **darkness chases you** | Void Crawler, Void Eye, Void Skull | The Void King (L60) |
| 61–70 | **Blood Moon Swamp**: toxic bog geysers, a **bog serpent chase**. **Levels 65–69 are the Olive Grove**: tons of living green olives that waddle, scream like goats and run away from you, falling olives, and a giant rolling olive chase (Level 64 has a few olives too) | Bog Leech, Swamp Lantern, Croaking Skull, Screaming Olives | **The Mire Hag** (L70) |
| 71–80 | **Creepy clown carnival**: striped tents, a turning ferris wheel, string lights, **swinging pendulum blades**, a **clown car chase** | Creepy Clown (giggles, honks and hunts you), Clown Balloon, Jack-in-the-Box Clown | **Mr. Giggles** (L80) |
| 81–90 | **Marble chess hall**: checkerboard floors, giant pieces, falling chess pieces, a **giant Rook chase** | Army Pawn, Army Knight, Army Bishop (they march back and forth; touching one kills you) | **The Living Board** (L90): a huge King challenges you to a REAL game of chess. Get checkmate to win! |
| 91–100 | **Haunted WW2 battlefield**: muddy trenches, barbed wire, a ruined town, sweeping searchlights, **bombs falling from the sky** (a red target shows where), blinking **landmines**, and a **ghost tank chase** | Gas Mask Ghost, War Crow, Helmet Skull (none of them shoot) | **The Iron Beast** (L100): a haunted tank with nobody inside |
| 101–110 | **The Blackout**: you see the whole level ONCE in a flyover, then the lights go out and you only have a tiny light around you. Easy jumps, but you have to remember them! Checkpoints and the portal glow faintly. | Shadow Crawler, Shadow Bat, Shadow Skull (you only see their glowing eyes) | **The Light Eater** (L110), and the lights come back on for the fight |
| 111–120 | **The Haunted Mansion**: striped wallpaper, portraits whose eyes follow you, lightning in the tall windows, candelabras, suits of armor, **falling chandeliers**, and a **ghost butler chase**. Level 111 (Creaking Halls) is built; 112–120 coming soon. | Creeping Hand, Porcelain Doll Head, Haunted Candle | Coming soon (L120) |

### Levels 3–20
Built by `js/levelgen.js` from the obstacle pieces that were tested in Levels 1–2 (floating stones, small stones under fire, moving rafts, crumbling stones, elevator rafts, bounce-mushroom cliffs and pillars, fire runs, dash gaps, lava staircases, plank climbs, spike strips, crumbling bridges, dash pillars). Each level number gives its own layout, gets longer and faster as numbers go up, and has signs before every obstacle, checkpoints, shards, and the mini enemies of its group. Levels 10 and 20 end in a boss arena: the gate shuts behind you, boss music plays, and the exit opens when the boss falls.

Every level stores its route so an automated playtest can run it; all 20 levels have been beaten that way.

### Level 2 obstacles
Small stepping stones under spinning fire → an up-and-down raft to a high ledge → a sliding raft over lava → tiny crumbling stones → a bounce mushroom on a pillar → fire gauntlet → dash gap → stone staircase over lava → spike strips and fire → crumbling bridge → **finish portal**. There are 5 checkpoints.

### Level 1 obstacles
Floating stones over spikes → moving rafts → crumbling stones over lava → bounce mushrooms up a cliff → spinning fire bars → dash pillars → double-jump ledge climb → spike strips → a raft over lava → **finish portal**. There are 6 checkpoints along the way.

## Heads (Creepy Collection)

| Head | Price (shards) | Perk |
| --- | --- | --- |
| Hollow Mask | free | Balanced |
| Bonesy | 40 | Bounces higher off down-slashes |
| The Shade | 60 | Longer dash that recharges faster |
| Stitches | 80 | Jumps higher and runs faster |
| Count Fang | 100 | Wisp Bolt recharges twice as fast |
| Wrapz | 130 | Floaty: hold jump to fall slowly |
| The Rotter | 160 | +50% damage |
| Wick | 200 | Longer slash reach |

## Holiday heads (seasonal pages in the shop)

Each has its own ability. They can only be **bought** during their season, but once bought they're yours forever.

| Christmas (Nov 20 – Jan 6) | Ability | Thanksgiving (November) | Ability |
| --- | --- | --- | --- |
| Frostbite (120) | Triple jump | Turkey Terror (120) | Bounce mushrooms launch higher |
| Krampus (140) | Spin Slash recharges 2x faster | Pilgrim Skull (140) | Falling hazards wait 2x longer |
| Gingerdead (150) | Shard magnet | Pie Phantom (150) | Small shards worth 2 |
| Wicked Elf (160) | Slashes much faster | Corn Husk (160) | Jump a moment after leaving a ledge |
| Nutcracker (180) | Survives one monster hit per checkpoint | Cranberry Blob (180) | Can't be hurt while dashing |
| Rudolph Skull (190) | Lights up the dark farther | Harvest Crow (190) | Crumbling stones fall 2x slower |
| Cracked Bauble (210) | Two air dashes | Horn of Plenty (210) | Wisp Bolt fires two bolts |
| Dark Santa (240) | Chasers move 15% slower | Gravy Ghoul (240) | Much higher double jump |

## More heads (always on sale)

**Nightmare Collection:** The Peeper, Banshee, Tick Tock, Eight-Eyes, Plague Doctor, The Reaper, Moth Man, Void Crown.

**World Collection** (one head from each world): Screaming Olive (screams like a goat when you jump!), Lil' Giggles, Army Pawn, Gas Mask, Troll Face, Frost Widow, Void Eye, Light Eater.

Every head now costs twice as much as before (shards are rarer, so heads are special). Heads you already own stay yours.

## Idea of the Week

A green **Idea of the Week** button on the home screen lets players type an idea for the game (plus an optional nickname). Each player can send **one idea per week**, and the box opens again every **Monday**. Ideas go to a Google Form, so **only you** can read them. Nothing players type is shown in the game unless you approve it: the winner you pick, and (optional) the ideas you tick in your sheet.

**Set it up once (about 2 minutes):**
1. Make a Google Form with two **Short answer / Paragraph** questions: "Your idea" and "Nickname".
2. In the form, click the **⋮** menu → **Get pre-filled link**, type `IDEA` and `NAME` in the boxes, click **Get link**, and copy it.
3. In that link, the part after `entry.` next to `IDEA` is the idea box (like `entry.123456789`), and the one next to `NAME` is the name box.
4. Open `_src/js/ideas.js` and fill in `formUrl` (your form link, with `/viewform...` changed to `/formResponse`), `ideaEntry` and `nameEntry`. Then rebuild.

**Show approved ideas to everyone (optional):**
1. In the form's **Responses** tab, click **Link to Sheets** to make its Google Sheet.
2. In that sheet, add a column called `Show` and make it checkboxes (**Insert → Checkbox**).
3. Add a new tab called `Approved`, and in cell A1 type:
   `=QUERY('Form Responses 1'!A:D, "select A, B, C where D = TRUE", 1)`
4. **File → Share → Publish to web**, pick only the **Approved** tab and **Comma-separated values (.csv)**, click **Publish**, and copy the link.
5. Put that link in `listUrl` in `_src/js/ideas.js` and rebuild.

Now tick **Show** next to any idea that's OK, and it appears in the game's **Ideas this week** list. Unticked ideas are never shown or published. The list only shows ideas sent this week, so it empties every Monday.

**Every week:** read the ideas in the form's **Responses** tab, pick the best one, and put it in `WINNER` in `_src/js/ideas.js` with that week's Monday date, for example:
`WINNER: { week: '2026-12-07', idea: 'A level where gravity flips!', by: 'SkullKid' },`
When the next Monday comes, the old winner disappears by itself.

**The winner gets 500 tokens.** Copy the winning idea into `idea` exactly as they sent it. The game remembers the idea each player sent from their own device, so when their idea matches the winner, a popup gives them **500 tokens** (only once, even if they open the game after that week ends). Change the amount with `PRIZE` in `_src/js/ideas.js`.

## Code layout

The website only gets a **scrambled** copy of the game (`index.html`, `js/game.min.js`, `css/style.css`).
The real, readable code lives in `_src/`. Folders that start with `_` are never put on the website.

**To change the game:** edit the files in `_src/`, then rebuild the scrambled copy:

```
cd _tools
npm install
node build.js
```

Then commit everything (both `_src/` and the rebuilt files).

```
_src/index.html        screens: home, shop, holiday exclusives, how to play, controls, credits, pause, level complete
_src/js/themes.js      the look/enemies/boss for each group of 10 levels + the attack unlock schedule
_src/js/art.js         sky, moon, clouds, castle, forest, fog, lighting, checkpoints, portal, decorations
_src/js/world.js       tile map, collision and textured tile art (cached in chunks)
_src/js/level1.js      Level 1 layout (+ the LEVELS list)
_src/js/level2.js      Level 2 layout
_src/js/levelgen.js    Levels 3–111 (each world has its own mix of obstacle pieces) + chases, hazards, boss arenas
_src/js/entities.js    player, mini enemies, obby obstacles, boss attacks (eruptions, rollers, orbs, beams)
_src/js/chess.js       Real chess for the Level 90 boss (all the rules, easy computer opponent)
_src/js/boss.js        Bosses (each has its own mix of attacks)
_src/js/holiday.js     Holiday Exclusives (Sir Gobbles, the Thanksgiving boss)
_src/js/game.js        game loop, camera, checkpoints, deaths/timer, HUD
_src/js/heads.js       head art and perks
_src/js/audio.js       synthesized sound effects + boss-only music
_src/js/ideas.js       Idea of the Week (your Google Form link + this week's winner)
_src/js/ui.js          menus and shop
_tools/build.js        makes the scrambled website copy
```

## Music credits

- Edit God's boss music: **"Giga Chad Phonk x Slap House"** by **vineemusic**, from [Pixabay](https://pixabay.com/music/) (Pixabay Content License, free to use). File: `music/edit-god-phonk.mp3`.
- Ben's boss music: recorded by **Oliver** (background noise cleaned up). File: `music/ben-theme.mp3`.
