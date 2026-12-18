# Changelog

## 18 Dec 2026 (Star Quest 1.6.1)
- **Dash shield.** While dashing, and for 0.25 s after, nothing can hurt Arthur: bullets, meteors, robots and bosses pass through him, and a blue bubble shows around him. This makes it possible to dash through the Meteor Queen's attacks that fill the screen.

## 18 Dec 2026 (Star Quest 1.6: tougher bosses)
- **Every boss has two lives.** When the first life runs out, the boss goes into **RAGE MODE**:
  - it shakes and roars for a moment, with a red glow, and its health bar fills up again;
  - after that its attacks are about 45% faster, and it adds extra bullets and helper robots (the second-phase attacks it already had).
  - The bar shows ❤️❤️, then 🖤❤️, and flashes orange in rage mode.
- **More health per life** (Normal, in basic-blaster hits): Thorn Bloom 24, Engine Golem 28, Frost Crab 34, Robo Captain 36, Mega Press 40, Meteor Queen 48. That is doubled once you have the Super Blaster, because it hits twice as hard. Easy is ×0.7 and Hard ×1.35, as before.
  - Before, each boss had one life of 14–34 hits and turned angry at half health.
- **The Triple Shot counts once on a boss** (one hit per volley, not three).

## 18 Dec 2026 (Star Quest 1.5.1)
- **Saving is no longer automatic.** Stand at a save station and press B; the B button's label changes to "Save" there, and a "Press B to save" bubble shows above the station. Passing a station no longer saves by accident. Holding B after a save doesn't fire, so you don't shoot right away.
- **Bigger arrow pad when playing lying down** (Star Quest and Captain Cat): about 145 px on a phone, up from about 104 px, with bigger arrows. The Turbo GP left/right pad is unchanged.

## 18 Dec 2026 (Star Quest 1.5: music)
- **Music for Star Quest**, made by `_src/starquest/music/make_music.py`. It reuses the synthesised instruments and the composer from Block Worlds. The composer now also writes in minor, harmonic minor, Dorian and Lydian scales.
- **Eleven songs** (all instruments synthesised; about 3.2 MB in all; cached for offline play):

  | Song | Where | Mood and instruments |
  |---|---|---|
  | explore | Ship Halls, Command Center | hopeful space adventure: flute, electric-piano arpeggios, strings, light drums |
  | labs | Science Labs | curious and mysterious: vibraphone, plucked strings, clarinet, brushes |
  | garden | Star Garden | bouncy: flute, marimba, bongos |
  | engine | Engine Room, Robot Factory | busy machines: synth lead, pulsing bass, claps, toms |
  | cryo | Cryo Deck | cold and quiet: glockenspiel, harp, strings, sleigh bells |
  | dark | Cargo Hold, Damaged Deck | suspense: low string drone, a heartbeat, a lonely high piano |
  | hive | Alien Hive | creepy: an odd scale, eerie flute, low tuba, vibraphone, toms |
  | aqua | Aqua Tanks | floating: flute, harp, strings |
  | hull | Outer Hull | dreamy space: vibraphone, electric piano, strings |
  | boss | every boss fight | fast and exciting: synth lead, driving bass, strings, drums |
  | final | the Meteor Queen | big final theme: saxophone, tuba, strings, drums with tom rolls |

- **How it plays:** each room plays its part's song. A boss switches to the boss theme, the Meteor Queen to the final theme. Songs fade from one to the next and stop when paused, on the home screen or after the win. New "Music" setting, on by default.

## 18 Dec 2026 (Block Worlds 1.2, was Bloom Blocks)
- **A theme for everyone:** the game is now **Block Worlds** 🧩, with a new icon and hub tile. Points use ⭐ instead of 🌸. The address stays `/bloom/` and saves carry on.
- **Eight worlds**, each with its own blocks, sky, scenery behind, things in front, floating bits and friends:

  | World | Blocks | Scenery | Friends |
  |---|---|---|---|
  | Jungle | leaves | misty mountains, waterfall, trees with vines, big leaves, vines, a parrot | 🐒🦁🦜 |
  | Sunny Beach | starfish | sea, sailboat, palms, sandcastle | 🦀🐢🐬 |
  | Robot City | gears | night skyline with lit windows, antenna buildings, turning gears, a robot | 🤖🚗🚀 |
  | Under the Sea | shells | light rays, fish, coral, swaying seaweed | 🐠🐙🦈 |
  | Dino Valley | dino eggs | sunset volcano with smoke, flying pterosaurs, ferns, rocks, an egg and a bone | 🦕🦖🐣 |
  | Candy Land | candy swirls | candy towers, lollipops, candy canes | 🧁🍩🍪 |
  | Snowy Land | snowflakes | snowy mountains, pines, icicles, snowman | 🐧⛄🐻‍❄️ |
  | Outer Space | sparkle stars | nebulas, ringed planet, shooting star | 👽🛸🪐 |

  The Flower Garden world is gone.
- **Real music, a different song for each world**, made by `_src/bloom/music/make_music.py`:
  - Every instrument is synthesised with numpy (no samples): piano, electric piano, flute, saxophone, clarinet, marimba, vibraphone, glockenspiel, steel drum, ukulele, harp (plucked strings), bass, tuba, strings and synth.
  - Light drums: kick, snare, hats, shaker, brushes, bongos and congas, toms, claps, sleigh bells.
  - The songs:

    | World | Style |
    |---|---|
    | Jungle | flute, marimba and bongos |
    | Beach | steel drum, ukulele and shaker |
    | Robot City | synth, arpeggios and electronic drums |
    | Sea | flute, harp, strings and brushes |
    | Dino | clarinet, tuba and piano |
    | Candy | glockenspiel, piano and pop drums |
    | Snow | a waltz with glockenspiel, piano, strings and sleigh bells |
    | Space | swing jazz with sax, electric piano, walking bass and vibes |

  - Each song is composed from a chord progression with a seeded melody, mixed with a soft reverb and a gentle limiter, and made to loop with no seam: what rings past the end is added to the start.
  - Saved as AAC (.m4a) at 64 kbps: 30 to 42 s each, about 2.3 MB for all eight. The files are cached for offline play (build.py now copies a game's `music/` folder).
  - In the game, songs fade in and out when the world changes. The little built-in tune plays while a song loads or if it can't play.

## 18 Dec 2026 (Bloom Blocks 1.1)
- **Six levels, six worlds:**

  | Level | World | Block | Friends |
  |---|---|---|---|
  | 1 | Flower Garden | 🌸 flowers | 🐰🦋🐞 |
  | 2 | Sunny Beach | ⭐ starfish | 🦀🐢🦩 |
  | 3 | Candy Land | 🍭 candy swirls | 🧁🦄🍩 |
  | 4 | Under the Sea | 🐚 shells | 🐠🐙🐬 |
  | 5 | Snowy Land | ❄️ snowflakes | 🐧⛄🦭 |
  | 6 | Outer Space | ✨ sparkle stars | 👽🛸🪐 |

  - Each world also has its own sky, bed frame, cell colour, little music and floating bits in the air: petals, bubbles, sprinkles, snow or twinkles.
  - A bar at the top fills with points. The three friends join at a third, two thirds and the end.
  - A full bar gives a party: confetti, every block blooms away and the next world begins. Swaps refill for each level, and later levels ask a few more points.
  - New setting "Start in" (choose any world). The top card shows the level.
- **Depth in layers:**
  - **Far** (moves a little): sky, sun, clouds, sea, planets.
  - **Behind the bed** (moves more): hills with a fence and trees, palms, lollipops, coral, pines.
  - **The bed and tray:** they do not move. The tray panel is see-through, so the ground shows behind the blocks.
  - **In front** (moves the most, over the frame): big leaves and flowers, palm fronds and a sandcastle, candy canes, swaying seaweed and a swimming fish, snow drifts, icicles and a snowman, a planet and shooting stars.
  - The layers drift slowly at different speeds.
- **Brighter colours:** juicier block colours with a stronger shine.

## 18 Dec 2026 (new game: Bloom Blocks)
- **Bloom Blocks** (`/bloom/`): a block puzzle for little ones, set in a garden.
  - **Play:** drag flower blocks from the tray into an 8 × 8 garden bed. Fill a whole row or column and it blooms away: the flowers grow, spin and burst into hearts and petals.
  - **Scoring:** clearing more than one line at once, or clearing again and again, gives combo points.
  - **Dragging:** the block in your hand sits above your finger, its shadow shows where it will land, and the lines it would clear glow. It snaps to the nearest spot where it fits.
  - **Easy** (default): smaller pieces, the first block of each new set always fits, and it is often one that clears a line. 3 🔄 swaps for new blocks.
  - **Normal:** all the pieces, including the long 5, the 3 × 3 square and the big L, with 1 swap.
  - **End:** when nothing fits and no swaps are left, "The garden is full!" ends the game. Blocks that can't fit right now are shown faded.
  - **Garden friends:** every 400 points (700 on Normal) a friend comes to live in the meadow above the bed: bunny, butterfly, ladybug, bee and more.
  - Best score, background music, a saved game to continue, and its own icon and hub tile.

## 17 Dec 2026 (Turbo GP 3.10)
- **Two buttons only:**
  - The car always speeds up by itself. The "Gas pedal" setting is gone.
  - A is now the 🔥 turbo button and shows how many turbos are left; B is the brake. The separate turbo button is gone.
  - Keyboard: arrows to steer, ▼ to brake, Space for turbo.
- **The turbo no longer throws the car off the track in curves:**
  - Before, the outward push grew with the square of speed, so at turbo speed (1.32×) it was about 75% stronger, while steering stayed the same.
  - Now, with the turbo on, the curve pushes no harder than at normal top speed (and a bit less), and steering is 25% stronger.

## 17 Dec 2026 (Star Quest 1.4.1, Captain Boots 4.2.3, Turbo GP 3.9.5)
- **Back button easier to see:** lying down, Back is a solid red button with its arrow and the word "Back", in all three games.
- **Star Quest: crouch and shoot low.**
  - Hold ▼ on the ground: Arthur crouches with the blaster forward, his shots fly at knee height, and he can still turn around.
  - Low shots now hit slimes, fish and small robots. Standing shots also catch low robots a little more easily.
  - Crouching makes Arthur shorter, so high shots can fly over him.
  - On a ledge, hold ▼ a moment longer to drop through (or ▼ + A, as before).

## 17 Dec 2026 (Star Quest 1.4, Captain Boots 4.2.2, Turbo GP 3.9.4, home screen)
- **Home screen, every one-player game:** when a game is in progress, **▶ Continue** is the big first button and **New game** the small one. Before, "Start new game" was the big one.
- **Captain Boots, Star Quest and Turbo GP:**
  - No restart button on the game screen; New game is on the home screen.
  - Lying down, the C button is the same size as A and B. It sits above, between them.
- **Star Quest:** the first time you enter a room, every way out (side doors, holes in the floor or ceiling) is shut by red bars until you beat every robot in the room.
  - A red label shows how many are left.
  - Then "Room clear!" plays and the bars break.
  - Cleared rooms stay open for good, even when robots come back after a save.
  - Rooms seen in older saves count as cleared.
  - Boss rooms are not affected.
  - If a robot can't be reached, the doors still open after about a minute.
  - Setting: "Beat the robots to open the doors" (on by default).

## 17 Dec 2026 (Captain Boots 4.2.1, Star Quest 1.3.2, Turbo GP)
- **See-through buttons, rearranged:**
  - Smaller: the button size follows the short side of the screen.
  - A (jump) sits in the bottom-right corner, with B (shoot or sword) right beside it. C is smaller, above A.
  - The arrow pad is smaller too, so the thumb moves less.
- **Always play lying down** (new setting, on by default, in Captain Boots, Star Quest and Turbo GP):
  - When the phone is held upright or its rotation is locked, the game screen turns sideways, so the full-screen layout is always used. The home screen stays upright.
  - The arrow pad, Turbo GP's touch steering and taps on the Captain Boots map follow the turn.
  - Android phones that allow it (full screen or installed) are also locked to landscape.
- **Turbo GP** gets the full-screen layout:
  - The race fills the whole width.
  - Speed and turbo readouts, the position tower and the minimap move below the pills. The tower shows the top 3 and you.
  - The rear mirror stays at the top middle.

## 17 Dec 2026 (Captain Boots 4.2, Star Quest 1.3.1)
- **Full-screen play with the screen lying down** (shared `.ov` mode in `fg.css`; these two games use it):
  - The game fills the whole screen. Before, it sat in a middle column between the stats and the buttons.
  - The arrow pad sits in the bottom-left corner and A/B/C in the bottom-right corner, right under the thumbs. They float on top of the game, half see-through, and brighten while pressed. Sizes follow the screen height.
  - Score, coins and lives (or star chips, area and health) shrink to one small pill at the top left.
  - Pause, New, Full and Back become small icon buttons at the top right; Records stays on the home screen.
  - Standing up, everything stays as before.
- **Captain Boots:** the in-game timer and level name, the map hint and the level bar move away from the pills and the buttons. The wider screen shows more of the level ahead.
- **Star Quest:**
  - The Map button moves to the top middle and Pip's talk box to the top. The hearts and the little map move below the pills.
  - The camera is never wider than a room, so on a wide screen the whole room fits across and the view scrolls up and down.

## 17 Dec 2026 (Star Quest 1.3)
- **60 rooms (11 × 7 grid), three new parts of five rooms each.** Every room has its own background, wall tiles, things in front and life in the air.
  - **Aqua Tanks** (under the Damaged Deck): the lower part of each room is water, drawn in front with a moving surface.
    - In water Arthur sinks slowly and A swims up any number of times. Leaving the water upward gives a push out.
    - Fish chase you when you are in the water.
    - Backgrounds: an aquarium window, pumps and pipes, coral and seaweed, a sunken submarine, glowing jellyfish.
  - **Outer Hull** (past the Hive, outside the ship): about half the gravity, with jumps a little softer to match.
    - Meteors fall near Arthur, with a red warning mark where they will land.
    - Backgrounds: solar panels, the ship's engines, a satellite dish, the hull with lit windows and the name STAR QUEST, an asteroid field.
  - **Robot Factory** (below the hull): conveyor belts on the floor carry Arthur along.
    - Backgrounds: belts with boxes, an assembly line of robots, a crusher, a control panel with levers, molten metal.
- **New boss: the Mega Press.** It hovers over Arthur, smashes down, sends shock waves both ways along the floor and opens its weak eye while it is down. When angry, it also drops robots.
- **New gear: ⚡ Charge Shot** (the Mega Press's prize).
  - Hold B until the blaster glows, then let go for a big blast that goes through robots.
  - Only a charged shot breaks metal blocks. The Meteor Queen's throne room is now sealed with metal, and the Robo Captain tells you where to look.
- **Difficulty** (new setting on the home screen):
  - **Easy:** slower robots, more hearts dropped, weaker bosses, no elite robots.
  - **Normal:** as before.
  - **Hard:** faster and tougher robots, turrets fire more often, stronger and faster bosses, and the Mega Press hits for 2.
- **Robots get tougher deeper in the ship:**
  - They get a little faster and stronger in later parts.
  - Some glow red: these elites are stronger, shoot at you, and drop more hearts.
- The ship map zooms to the part of the ship you know, so it stays readable on a phone as the ship grows.

## 16 Dec 2026 (Star Quest 1.2.1)
- **Arthur redrawn:**
  - Standing still, he holds the blaster up across his chest. Before, it pointed straight forward at hip height.
  - Arm poses are set apart for standing, running, jumping, falling and rocket flying. The blaster now follows the angle of the forearm; before, aiming up pointed it the wrong way.
  - Rounder boots with coloured soles, knee pads, a belt with a gold buckle, a chest panel with lights and a jetpack with two thrusters.
  - In the helmet: eyebrows, an ear, a worried mouth when hurt, a thicker glass rim with two shines, and an antenna with a blinking light.
  - The blaster has a coloured stripe and shows the Triple Shot lights.
  - A small squash when he lands.

## 16 Dec 2026 (Star Quest 1.2)
- **Bug: no second jump coming up into a boss room.**
  - Cause: when Arthur jumped up through the floor hole, the boss or area talk opened in mid-air. The next A press only closed the talk, and when the game went on the jump was cut, so he fell back down.
  - Fix: talks that start when you enter a room wait until Arthur lands. Going up into a new room gives a small lift. After any talk, the jump is not cut for half a second.
- **Nine parts of the ship, five rooms each (45 rooms, 9 × 7 grid):**
  - Ship Halls, Command Center, Science Labs, Star Garden, Engine Room, Cryo Deck, Cargo Hold, Damaged Deck and Alien Hive.
  - The old Power Core, Comms Tower and Cargo Bay rooms were shared out among these parts. The new rooms of 1.1 moved. A 1.1 save inside a room that moved or no longer exists goes back to its save station, or to the Hangar.
- **Backgrounds:** every room has its own drawn background, not just new colours.
  - **Ship Halls:**
    - a row of windows;
    - a big window onto a ringed planet;
    - a corridor of doors A1 to A4;
    - an airlock;
    - an observation lounge.
  - **Command Center:**
    - a star-map screen;
    - a wall of monitors;
    - a hologram globe;
    - a radar;
    - server racks.
  - **Science Labs:**
    - specimen tanks with creatures;
    - shelves of flasks;
    - a microscope and a DNA hologram;
    - a robot arm building a robot;
    - a tesla coil.
  - **Star Garden:**
    - a big fruit tree;
    - vegetable planters;
    - a pond and a waterfall;
    - glowing mushrooms;
    - sunflowers and butterflies.
  - **Engine Room:**
    - pistons;
    - gears;
    - a furnace;
    - a turbine;
    - pipes with gauges and steam.
  - **Cryo Deck:**
    - cryo pods;
    - ice crystals;
    - a frozen waterfall;
    - a frozen mammoth;
    - a snowy planet.
  - **Cargo Hold:**
    - crate shelves;
    - a crane with chains;
    - barrels;
    - shipping containers;
    - a dusty corner with cobwebs.
  - **Damaged Deck:**
    - a hull breach open to space;
    - loose wires;
    - broken steam pipes;
    - a fallen beam;
    - red alarm lights with a DANGER sign.
  - **Alien Hive:**
    - honeycomb;
    - eggs;
    - tentacles;
    - a giant meteor crystal;
    - goo pools.
- **Walls and things in front, per part:**
  - Each part has its own wall tiles: tiles in the labs, bricks in the garden, ice blocks, ribbed metal in the hold, dented panels on the damaged deck, bubbly walls in the hive.
  - Each part also has its own things in front: pipes, icicles, chains with hooks, sparking loose wires, big leaves, vines.
  - A little life in the air: snow, pollen, spores, embers, bubbles and dust, with sparks and flickering lights on the Damaged Deck.
- The crew members were moved to fit the new parts.

## 16 Dec 2026 (Star Quest 1.1)
- **Twice the ship:** 44 rooms on an 8 × 7 grid (was 21 on 6 × 5). The old rooms keep their places, so saves still work. Four new areas, each with its own scenery and robots:
  - **Cryo Deck:** icicles and frozen pods; sliding penguin bots.
  - **Cargo Bay:** crates and hook rings.
  - **Comms Tower:** radar dishes.
  - **Alien Hive:** goo bubbles and vines; slimes.
- **Story:**
  - Pip, a little helper robot, flies behind Arthur and talks in a talk box. The game waits while it is open; tap or press A to go on, and the text types itself out.
  - Story parts: an intro, a line for each new area, and boss intros.
  - Six crew members wait with a "HELP!" bubble, each with a hint (Doctor Kim is frozen in ice). Touch one to beam them to safety. The map shows 🆘 rooms, and the final result counts the crew saved.
  - The Robo Captain was being controlled by the meteor. He now gives the X-Ray Visor. The last boss is the **Meteor Queen** in the Hive, who drops meteors (with a red warning on the floor) and shoots spreads.
- **New gear and locks:**
  - 🔱 **Triple Shot** (prize of the new **Frost Crab** boss, who throws ice and charges): three shots at once, and it opens green doors.
  - 🪝 **Grappling Hook** (Cargo Bay): a yellow target shows on the nearest ring or shutter in reach, and the C button changes from Dash to Hook. Hook a ring to be pulled up to it (A lets go with a hop), or hook a shutter to pull it open. H on a keyboard.
  - 🥽 **X-Ray Visor**: invisible walls (solid, with only a faint sparkle) show up and break with a shot. Fake walls hide secret rooms with star chips; the visor makes them glow.
- **Robots:**
  - A beaten robot explodes (flash, shock ring, flying parts, smoke and a small shake) and is gone. Before, it stayed on screen pale and frozen, because its hit timer never ran out.
  - Beaten robots stay gone until you touch a save station.
  - Bosses shake, flash and blow up in a chain of explosions.
- **Fixes:**
  - Standing on a ledge with your head in the ceiling no longer slides you sideways.
  - Shafts with a door in the ceiling have their top ledge one tile lower.
  - Hearts wrap to two rows when there are more than six.

## 16 Dec 2026 (Beauty Salon 1.4)
- **A new layer to cut:** the top of the head has its own locks (9). They can be cut, grown, curled, combed and dyed like the rest. Most lie over the crown; Omar's stand up as spikes. A small crown piece joins the two sides of the hair, so there is no gap at the top.
- **Long hair falls differently by customer** (`side`): hang (as before), layered (short at the front, long at the back: Lia), flip (ends turn out: Nina), inward (bob ends curl in: Mei), waves (big S waves: Ruby, Yara). Pigtails, pony and buns are unchanged.
- **New customers:** Nina and Yara. Omar is now short with a spiky top.
- **Lipstick** colours the lips around the mouth: a lip ring around the open smile (the inside stays dark with a tongue), a shaped upper and lower lip on the closed smile, and a ring on the "o" mouth.
- **Looks:** eyebrows in the hair colour, lashes for the girls, a soft shadow under the hairline, a nose shine; the tools and colours sit on a soft tray; glowing mirror bulbs, a skirting panel and buttons on the chair; a camera flash and a photo frame with stars when she presses ✅.

## 16 Dec 2026 (Back button; Dance Party 1.2; Beauty Salon 1.3)
- **All games:** the game screen has one **Back** button (← arrow) that opens the game's home screen. Home and Exit are gone from the game screen. "← All games" on the home screen is the way out.
- **Dance Party 1.2:**
  - Levels: after each song there is a party (confetti, fireworks, the girls pose), then the next place starts by itself. A run is ten places, and the score is added up. The home setting is now "Start at".
  - Four new places, each with its own scenery, moving lights, music and outfits:
    - **Country Fair:** festa junina flags, barn, bonfire and fireflies; banjo; straw hats and plaid dresses.
    - **Future City:** neon towers and flying saucers; bright synth arpeggios; sci-fi headbands.
    - **Techno Party:** DJ booth, speakers and lasers; four-on-the-floor beat; headphones.
    - **Rock Stage:** amps, a drum kit and spotlights; distorted power-chord guitar and rock drums; star sunglasses, a microphone and a guitar.
  - Shared `KID.drawEmoji` now follows the canvas scale, so emoji held by characters are the right size.
- **Beauty Salon 1.3:**
  - New body: neck, a cape over round shoulders with a frilly collar, a soft gradient and folds.
  - Hair is drawn as one mass (ink outline, darker fill between locks, thin strand lines and a soft highlight) instead of separate stripes with white streaks.
  - Less dirt shown on the hair.

## 16 Dec 2026 (Dance Party 1.1, Beauty Salon 1.2, Yummy Kitchen 2.0)
- **Shared:** `KID.music`, a gentle background loop made with Web Audio. Salon and Kitchen have a Music setting for it, which also follows the Sounds setting. The kid games also use the layered-scenery idea from Captain Boots: far, middle and front layers that drift with a slow camera sway.
- **Dance Party 1.1:**
  - 🐢/🐇 buttons change the tempo in the middle of a song (¾× to 1½×). The music, the falling speed and the points all follow.
  - The girls no longer turn their heads; the big-streak move is now a hop with a skirt twirl.
  - The scenery is in layers (sky, far, near), with a stage front, footlights pulsing on the beat, and soft lights in front.
- **Beauty Salon 1.2:**
  - Hairstyles with tapered locks: side fringe, bob with a blunt fringe, afro, ponytail, pigtails with scrunchies, buns that grow with the hair, curly fringe, spiky, and a parting.
  - A pet shop with four real cartoon pets: a golden puppy, a poodle, a tabby and a fluffy grey cat.
    - Each has fur tufts on the head, ears or cheeks, chest and a wagging tail, and comes in muddy and messy.
    - Tools: bath (foam, wet fur), brush, trim, dry (fluffs back up), fluff, claw polish, bows and a treat (🦴 or 🐟).
  - A single big ✅ button saves the customer and goes back to the picker. The 👥 and 💾 buttons are gone, and the picker has a 🐾 pets section.
  - The salon and the pet shop are painted in layers, with music.
- **Yummy Kitchen 2.0:**
  - The plate shows the order as shapes: coloured on Easy, plain shapes on Medium, none on Hard.
  - The pieces must go in the right order from the bottom up (toppings in any order). A wrong piece wobbles and slides off the plate.
  - The dish is served when it is complete. Stars come from mistakes, and on Hard from a patience bar.
  - 💡 makes the next piece bounce, and it bounces by itself on Easy after a few seconds.
  - New look: kids as customers behind the counter, a kitchen in layers (window, wall and shelf, counter, front plant), and nicer food with shading. Burgers now end with the top bun, and there is music.

## 16 Dec 2026 (Exit is back; Beauty Salon 1.1)
- **Exit button:** back on the game screen in every game, next to Home, as before. The version notes that said it was removed are gone.
- **Beauty Salon 1.1:**
  - 👥 Customer picker with 14 customers to choose from:
    - girls and boys with different skin tones, hair types (straight, wavy, curly, coily), eye shapes and freckles;
    - a puppy (snout, floppy ears) and a kitty (pointy ears, whiskers).
  - 💾 Save slots:
    - The current customer is kept with her look and shows up in the picker; tap her to keep styling her. ✅ also saves.
    - Up to 18 are kept. Tap ✖️ twice to delete one.
  - New customers start from scratch.
  - A new hand for the nails: a wider palm, rounder fingers, a sleeve and a cushion, sized so the colours don't cover it. The puppy and the kitty get a paw with four claws instead.

## 16 Dec 2026 (three games for little ones)
- **Dance Party 1.0** (new), a rhythm game:
  - Notes fall in 3 lanes (4 on Hard); tap them when they reach the circles. Each caught note plays the tune; the band (bass, chords, drums) plays along with Web Audio.
  - Two girls dance on the left and right. Their moves change every two bars, get bigger as your streak grows, and they strike a pose when you catch a note.
  - Six places, each with its own scenery, outfits, instrument and song: Princess Castle, Under the Sea, Candy Land, Space Disco, Rainbow Garden and Ice Palace.
  - Three levels (Easy, Medium, Hard). You get 1 to 3 stars at the end of each song, and "Next" takes you to the next place.
- **Beauty Salon 1.0** (new):
  - Hair: wash (removes dirt and leaves), comb (removes tangles), cut (swipe across), grow, curl, colour (including rainbow) and clips.
  - Nails: clean, polish, glitter, stickers and dry.
  - Make-up: lipstick, blush, eye colour, face stickers and glasses.
  - Tap ✅ to show the customer the mirror (1 to 3 hearts). Every customer has a different look.
- **Yummy Kitchen 1.0** (new):
  - Build burgers, pizzas, ice creams and cakes for animal customers: five per shift.
  - Easy: make anything you like. Medium: copy the picture in the bubble. Hard: bigger orders, and the order of the layers counts.
- New shared code for these games: `_src/shared/kids.js` (drawing helpers, sparkles, the girl character) and `kids.css` (layout and big buttons).
- `FG.sound.ctx()` gives games the audio context, for music.

## 16 Dec 2026 (simpler home screens in every game)
- Every game's home screen now fits on one phone screen:
  - The header is a small band with the title; the long description is gone.
  - Options are drop-down lists with names only, one per row: player, game mode, rivals, track, car, and so on. Setting labels lose their notes in brackets, and choices lose their small descriptions.
  - High scores, style/settings, players, rules and how to play open as sheets from a row of buttons under the main card. "Clear all results" moved into the high-scores sheet (into the Records panel in Family Chess).
  - The help lines under "Who plays" are hidden.
  - The two-player games (chess, checkers, four in a row) keep their side-by-side player tiles on phones.
- The version history is no longer shown in the games. The build writes each game's history to `<game>/CHANGELOG.md`, so it can be read on GitHub.
- The shared code is in `_src/shared/home.js` and `home.css`. Family Chess includes these files too.
- All games: patch version bump with a changelog line.

## 14 Dec 2026 (Captain Boots 4.1.1; Turbo GP 3.9)
- **Captain Boots 4.1.1:** holding forward in the air (jumping or gliding) added 5 tiles/s of speed every second, because the air speed limit slowed him less than the air acceleration pushed him. In a test with Run held and repeated jumps he reached 19.9 tiles/s. Holding a direction can no longer push him past his top speed (5.2 walk, 8.4 run); only springs and cannons can, and he slows back down after those.
- **Turbo GP 3.9:**
  - The Grand Prix always started in the desert, whatever track was picked. It now starts on the track chosen in the settings and goes round all ten. The setting is now called "Track (Grand Prix starts here)".
  - Stronger colours, like Captain Boots: every scenery colour gets more saturation (greys and whites stay as they are), and so do the ground bands, the sky tops and the painted panels. The panels are also less washed out by the fog.

## 14 Dec 2026 (Captain Boots 4.1; Turbo GP 3.8 painted panels)
- **Captain Boots 4.1** (animation fixes):
  - The head no longer turns backwards on its own: the idle look-around is now a small head tilt.
  - The hat no longer spins while gliding; it lifts a little and wobbles.
  - The tail is one smooth curve that curls up, with a striped tip, instead of broken segments.
- **Turbo GP 3.8** (scenery in the style of panels, like Captain Boots):
  - Two painted cartoon panels per track, with ink lines: a far ring that moves with the camera, and a near ring standing on the ground around the circuit, so it slides past as you drive.
  - Each track has its own landscape: desert mesas and pyramids, coast islands with a lighthouse and sailboats, zoo savanna with snowy mountains, acacias, giraffes and elephants, forest pine ridges and giant mushrooms, a giant bedroom wall with a window, clock and bookshelf, voxel hills and clouds, a night skyline with neon signs, snowy alps and igloos, crystal peaks and orb plants, and smoking volcanoes with dinosaurs.
  - The old generic 3D far hills are gone; the special far items (volcano cone, ringed planet, moon, block clouds) stay.
  - Ink outlines are back on the near scenery, and filmic tone mapping is off, so colours are stronger.
  - Each panel is painted once per track and its canvas is freed after upload. Speed is unchanged in the software-renderer test.

## 13 Dec 2026 (new game: Star Quest)
- **Star Quest 1.0** (`/starquest/`): a gentle metroidvania with Arthur as the hero, in a space suit and glass helmet. The suit, hair and skin colours are settings.
- **The ship:** 21 rooms of 22 × 13 tiles on a 6 × 5 grid, in six areas (Hangar, Science Labs, Star Garden, Engine Room, Power Core, Bridge).
  - The rooms are built from a list of links with locks: blue doors (shoot), red doors (Super Blaster), cracked walls (Dash), high doorways and shafts with wider ledge spacing (Double Jump), and a bare shaft (Rocket Boots).
  - Room interiors (ledges, crates, enemies and 42 star chips) come from a fixed seed, so the ship is the same every game.
- **Gear and bosses:** Double Jump in the labs. Thorn Bloom gives the Dash, Engine Golem gives the Super Blaster, the Rocket Boots are behind a red door in the core, and Robo Captain on the Bridge ends the game.
- **Other features:** 4 energy tanks, 5 save stations, no lives (you go back to the last save station and keep everything), a corner minimap and a full ship map, and a camera that stays inside the room and pulls back in boss rooms.
- **Look:** the same 2D cartoon engine as Captain Boots, with cached tile pictures at fixed sizes, two parallax wall layers (portholes with stars and planets; pipes and consoles), and pipes in front.
- **Checked:** with a movement model, every lock holds until its gear is found, and with all gear all rooms, items, bosses and stars are reachable. Real jump heights were measured in the game: 3.2 tiles, 5.7 with the double jump, and the rocket shaft clears.

## 13 Dec 2026 (no black flashes; bigger Marble Rush cannon)
- Captain Boots 4.0.1: iPad Safari has a fixed budget for canvas memory and shows black when it is exceeded.
  - Old tile pictures and scenery layers are now freed at once (set to size 0).
  - Tile pictures are made only at fixed sizes, in steps of about 19%, and scaled to fit, so the zooming boss camera no longer creates new ones every few frames.
  - Scenery layers are repainted only when the tile size changes by more than 35%.
- `fg.js`: setting a canvas width or height to its current value is now skipped. Such a write wipes the canvas, so a layout pass with no real change can no longer cause a flash in any game.
- Marble Rush 1.3: the cannon is scaled to as big as the track allows, from 1.2× to 1.7×. Its base stays clear of the groove. The slingshot grab area and the shot start point scale with it.

## 13 Dec 2026 (Captain Boots 4.0 in 2D, lighter Turbo GP and Rocket Run)
- **Captain Boots 4.0** is drawn with the 2D canvas; three.js is no longer included, and the built file went from about 750 KB to about 165 KB. The game rules, levels, physics, bosses, saves and controls are unchanged.
  - Layers from back to front: a sky gradient with sun or moon, stars and cartoon clouds; three painted scenery layers sliding at 0.12, 0.38 and 0.66 of the camera speed (each painted once per level and tile size, then repeated sideways); the tile plane; things on the path drawn after the cat (bushes, grass, flowers, rocks, fences, crystals); and big soft shapes along the bottom at 1.35× speed.
  - Tiles are cached sprites at the current tile size: the ground picks its edges from its neighbours (grass or stone cap, open sides, depth shading). Blocks, ledges and spikes are cached too. Characters, enemies, bosses, coins and effects are vector drawings with thick ink outlines. The cat is posed every frame (legs with knees, arms, rapier, cape, tail, plume, blinking).
  - The world map is a painted island; tapping a level uses 2D hit testing.
  - In the headless software renderer a level runs at 60 fps, against 3 fps for the 3D version.
- **Turbo GP 3.7 / Rocket Run 1.4**:
  - Scenery uses `MeshSceneryMaterial`, a new Lambert material from `look3d.js`; the old toon materials also become Lambert. Cars, coins and the hero stay physically based.
  - The sky clouds use 3 noise octaves with simpler shading.
  - Pixel ratio is 1.5.
  - Turbo GP has no sun shadows: each car keeps a stronger soft contact shadow, the paint has no clear coat, and each wheel (tyre and rim) is one mesh.

## 13 Dec 2026 (visit counter, ready but off)
- New `_src/shared/stats.js`: a GoatCounter counter with no cookies and no personal data. It counts each opening of the hub or a game, plus one-off events per device: `new-device` and `installed-app`. It sends nothing from localhost or a private network address. The build adds it to every page only when `_src/stats-code.txt` holds the GoatCounter site code, so it is off until then. The offline cache ignores the counter's requests.

## 13 Dec 2026 (Captain Boots 3.2.2, lighter)
- Pixel ratio starts at 1.5 instead of 2 (about half the pixels on iPad), PCF shadows at 1024 (512 on the middle quality) instead of soft 2048, quality steps down sooner (average frame over 21 ms).
- `warmUp()` compiles every material before the level starts (including the loose coin, brick shards, dust, sparkles and fire), so the first coin from a block or the first broken brick no longer pauses to compile shaders.
- The score card and the level bar are only written when their text changes (they were rewritten every frame).
- Less forward lean when running.

## 13 Dec 2026 (Rocket Run 1.3)
- New runners: skater kids on skateboards instead of the robot (four colours, each with its own skin, hair and wheel colours). Proportional build (about six heads tall): pelvis, hips, knees, ankles, shoulders and elbows, hoodie, jeans, sneakers, glossy helmet, rocket backpack. The feet stay on the board through a two-bone solver; the kid stands across the board turned a little toward the camera. Procedural moves: riding crouch with balancing arms, a push with the back foot every few seconds, ollie (nose up), a kickflip on every third jump and with super-jump boots, deep crouch for slides, lean into lane changes, upright flight with the rocket, a tumble off the board on a crash. The GLTF robot and its loader are no longer included (the files stay in `_src/vendor/`).
- Same modern look as Turbo GP and Captain Boots via `look3d.js`: sky dome with clouds and stars, image-based light, no outlines, metal coins with a rim, soft round sparkles; the camera is a little closer.

## 13 Dec 2026 (Captain Boots 3.2.1)
- Fixed a freeze when collecting a coin: `hideCoin` still updated the removed coin outline mesh (`world.coinOut`), which threw and stopped the game loop. Checked with a bot that collects every coin and visits every block, paw and item in all 8 levels: no errors.

## 13 Dec 2026 (modern graphics for Turbo GP and Captain Boots)
- New shared `_src/shared/look3d.js` (included after three.js): colour management like newer three.js (hex and CSS colours are sRGB, converted to linear; sRGB output with ACES filmic tone mapping), cartoon `MeshToonMaterial` becomes `MeshStandardMaterial`, canvas textures are sRGB, a sky dome shader (gradient, sun glow, drifting fbm clouds, twinkling stars) that also lights the scene through a PMREM environment map, and a soft dot sprite for particles. Black outlines are gone.
- **Captain Boots 3.2**: soft sun with 2048 shadows, sky with clouds, three layered ridges fading into the haze, a land slope behind the path so trees stand on ground, grass blades hanging over tile edges, tinted soil getting darker with depth, faceted rocks, round flowers, thin grass blades, glossy amber "?" blocks, rounded bricks, metal coins with a rim, drifting pollen / snow / fireflies / crystal dust. New jointed cat (thighs, knees and boots with cuffs, elbows, purple tunic, plume feather, halo-free hat), procedural animation where every joint eases to a target pose: stride follows the distance run (no sliding feet), lean, bob and hip twist, tucked legs and balancing arms in the air, glide and wall poses, springy six-link tail, rippling cloth cape, bouncing feather, ear flicks, look-around when idle. The camera comes closer on phones held upright.
- **Turbo GP 3.6**: same light and sky, sun shadows that follow the player's car (shadow map drawn once per frame, not again for the mirror), smooth asphalt with tyre lines and edge lines, banks and ground with a grain texture and gentle colour variation instead of stripes, shiny water on Sea Coast, rounder trees. New formula cars: lofted bodies and side pods, glossy clear-coat paint, carbon wings and floor, halo, mirrors, suspension arms, rubber tyres and metal rims with spokes that spin, front wheels that steer, a chassis that rolls in corners and dips when braking, brake lights, a soft contact shadow. Tyre smoke when sliding or braking hard, dust off the road, turbo sparks.

## 12 Dec 2026 (controllers only where they help)
- Touch-first games hide the game controller by default, with a Home toggle "Show the game controller" (`.app.nogpad` hides the whole controller, `.app.nopad` only the arrow pad): Block Drop 1.3 (drag, tap, flick), Brick Blaster 2.2 (touch to aim, let go to launch, drag the paddle), Snake 1.3 and 2048 1.3 (swipe), Cheese Chase 1.3 (swipe; A sprint and B squeak stay). Start messages follow the setting.
- Turbo GP 3.5 and Captain Boots 3.1 use the left/right-only pad; Captain Boots gets an orange ⬇ button for the ground pound.
- Phones held upright: slimmer game buttons and score card, smaller gaps.

## 12 Dec 2026 (bigger games on phones)
- Fixed a double gap at the top and bottom of every game on iPhone: inside the hub's frame iOS still reports the notch and home-bar insets, so games added them a second time (about 60 px at the top and 34 px at the bottom were wasted). Games now detect that they run inside the hub (`html.framed`) and leave the insets to the hub; all safe-area values go through `--sat/--sar/--sab/--sal`. Opened on their own, games still keep clear of the notch.

## 3 Dec 2026 (Rocket Run 1.2)
- The arrow pad is now two big separate buttons, ◀ and ▶ (new shared option `FG.gamepad({dpad:'h'})`: left/right only, never up or down), so changing lanes can no longer trigger a jump or a slide. A = jump, B = slide.

## 3 Dec 2026 (Marble Rush 1.2)
- Three looks, each with its own marbles, floor, track trim, cannon, hole, decorations and sounds: Pharaoh's Temple (wooden marbles with grain, sandstone, hieroglyphs, pyramids, obelisks, palms, pharaoh-striped cannon; woody knocks), Space Station (glowing marbles, neon panels, UFO cannon, black-hole portal, flying ships; blips), Metal Factory (steel marbles, diamond plate, gears, barrels, grinder; metallic clanks). Setting "Look and sounds": follow the world or fix one look.
- Slingshot aiming: touching within the cannon area and dragging aims the cannon away from the finger; release shoots, a quick tap swaps. Tapping elsewhere still aims at the point.
- Current marble shown big on top of the cannon with a ring and glow of its colour, plus big in the top-right corner with the next one; aiming dots in the marble's colour.
- Gaps always close (the front part always rolls back); matching colours at the junction still make combos.

## 3 Dec 2026 (fixes after the first plays)
- **Turbo GP 3.4**: the slopes beside raised roads now stop before they reach another part of the track (they covered the road on Block World and Frozen Peaks; checked by raycasting every track). Block World has a new layout that no longer crosses itself; the Tiny Town pencils lie along the road.
- **Rocket Run 1.1**: left and right were swapped (the camera looks along +z, so +x is screen-left); fixed. New runner: the animated RobotExpressive model (Tomás Laulhé / Quaternius, CC0, from the three.js examples), toon-shaded in four colours, with run, jump, slide, fall and idle animations and a rocket backpack that follows the torso. Clouds in the sky. Adds the r128 GLTFLoader and the model (base64) under `_src/vendor/`.
- **Marble Rush 1.1**: real 3D with three.js: glossy marbles that roll (environment reflections, shadows), a stone groove with rims swept along each track, a golden cannon creature, a hole with teeth that glows red near the end, 3D decorations per world. Heavier chain: the part that rolls back accelerates slowly and knocks the line behind it back a little when it hits, with deep knocking sounds for every hit.

## 3 Dec 2026 (three new games)
- **Rocket Run 1.0** (new, 3D): endless runner in the cartoon three.js style. Three lanes, jump, slide, ramps onto wagons, coins, power-ups (magnet, shield, double coins, rocket, super jump), worlds that change every 700 m (Toy City, Jungle, Desert, Snowy Mountains, Moon Base), three runners (Max, Luna, Bolt), one second chance per run.
- **Gem Quest 1.0** (new): match-3 with faceted gems, Line/Bomb/Rainbow specials and special+special combos, cascades, hints, shuffles, bonus moves turning into Line Gems. 24 levels in 3 worlds with ice, stones, chains and crowns, 3 stars per level, 3 lives per game, progress kept per player.
- **Marble Rush 1.0** (new): marble chain shooter on 7 track shapes (rows, spiral, waves, horseshoe, square spiral, heart, zigzag, plus mirrored versions), gap pull-back combos, power-up marbles (bomb, slow, reverse, laser aim), 15 levels in 3 worlds, 3 stars per level.
- Hub: the three new games on the Play solo tab with a NEW badge, screenshots and icons.
- Turbo GP 3.3 / shared: settings rows with more than 5 choices wrap into a grid (the track list was cut off on iPad).

## 2 Dec 2026 (Turbo GP 3.2)
- **Three buttons** in Turbo GP: A = gas (hold), B = brake, new orange 🔥 = turbo, arranged in a triangle on the right (▲ is also gas, ▼ also brake). The shared controller now supports a third button (`c`).

## 2 Dec 2026 (Turbo GP 3.1)
- **Gas pedal**: new setting, on by default: hold A to accelerate, let go to slow down, ▲ for turbo, B or ▼ to brake (keyboard: ▲/W gas, Space turbo). "Automatic" keeps the old behaviour (A = turbo).
- **Steering fixed**: the car used to rotate the wrong way (nose left when steering right), which made the back seem to turn first. Cars now pivot on the rear axle and point where they are going, rivals too.
- Turbo count shown on screen; the mirror fits between the speed and the minimap on phones.

## 2 Dec 2026 (Turbo GP 3.0)
- **Turbo GP 3.0** in real 3D (three.js, same cartoon look as Captain Boots): road with hills and banked curves, toon-shaded race cars with outlines, tail lights, turbo flames and shadows, chase camera.
- Every track is its own 3D place: pyramids, cacti and camels; palms, umbrellas, a lighthouse and floating boats; zoo fences, acacias and animals; pines and giant mushrooms in fog with fireflies; giant toys (blocks, pencils, apple, teddy, duck); cube trees and cube hills; skyscrapers, street lamps, neon arches and headlights; snowy pines, snowmen and snowfall; glowing crystals, a UFO and a ringed planet; a smoking volcano with lava pools, dinosaurs and embers.
- Rear-view mirror and a live race order on screen.
- Fair rivals: mud, puddles, lava and goo slow them down and ice and oil make them slide, just like the player. Difficulty now changes how often rivals see trouble coming (Easy 25%, Normal 55%, Hard 80%), their speed, and how many turbos they use; they also take boost strips, lift for sharp curves and avoid running through each other.
- Quality drops automatically on slower tablets (outlines first, then resolution).

## 2 Dec 2026 (Captain Boots 3.0, backups)
- **Captain Boots 3.0**: cartoon look (toon shading, black outlines, real shadows), new cat model (big eyes that blink, squash and stretch, flowing cape, long rapier), layered scenery with grass, flowers, bushes, trees, far hills and front rocks.
- New moves: wall slide and wall jump, ground pound (▼ in the air). Tighter Mario-style jump curve (hold for higher, apex hang, heavy fall), fewer hat flaps.
- New dangers: crumbling blocks, cannons with cannonballs, spinning fire bars, springs. All 8 levels redesigned and checked for reachability.
- Three difficulties: Easy (5 lives, no clock), Normal (3 lives, 300 s per level), Hard (240 s, faster enemies and bosses, no hat flaps). Quality drops automatically on slower tablets.
- **Hub**: "Move to a new tablet or phone" saves every player, ranking, record and game progress into one backup file and loads it on another device.

## 2 Dec 2026 (Turbo GP Grand Prix)
- **Turbo GP 2.0**: Grand Prix mode with 10 races (2 laps each), F1-style points (25-18-15-12-10-8), standings after every race with a 10-stop progress trail, and a podium after race 10. Single race mode kept (3 laps).
- Ten themed tracks: Desert Dunes, Sea Coast, Safari Zoo (mud), Enchanted Forest (fog, fireflies, puddles), Tiny Town (giant toys, orange toy road), Block World (cube scenery), Night City (neon, street lamps, headlights, oil), Frozen Peaks (snow, slippery road, ice), Alien Planet (moons, huge hills, goo) and Volcano Rush (lava, embers, dinosaurs).
- Minimap of the whole track with every car; three difficulty levels (Easy, Normal, Hard).

## 2 Dec 2026 (map, bosses, pictures)
- **Captain Boots 2.0**: 3D world map with 8 levels in two kingdoms; win a level to open the next; bosses Brutus the Bulldog (1-4) and Baron Crow (2-4); 3 golden paws per level; slimmer cat with a long sword and a swing arc; new jump and run physics, moving clouds, frogs; far fewer draw calls so it runs smoothly on tablets.
- **Brick Blaster 2.1**: walls are taller than the screen; every lost ball moves the wall down and shows more bricks.
- **Game controller**: with the screen sideways, the arrow pad is on the left edge and A/B on the right.
- **Hub**: every tile shows a see-through picture of the game.
- **Clear all results** moved from the Records window to the bottom of each game's Home (under Version history), in every game.
- **Sound on iPhone**: audio unlocks on the first tap and plays as media, so the silent switch no longer mutes the games.
- **Layout on iPhone, iPad and Lenovo Tab**: in games with the controller, Pause/New/Home/Records/Exit sit at the top; sideways, the score is top-left above the arrow pad and the game buttons top-right above A/B. Bigger buttons on tablets, compact side panels on phones lying down, games open inside the iPhone safe area (no more content under the clock), and the hub no longer runs off the right edge.
- Versions: Chess 1.5, Checkers 1.3, Four in a Row 1.2, Treasure Trail 1.1, Minesweeper 1.2, Block Drop 1.2, Cheese Chase 1.2, Snake 1.2, Turbo GP 1.2, 2048 1.2, Sudoku 1.1.

## 1 Dec 2026 (controller and Captain Boots)
- **New: Captain Boots 1.0**, a 3D platform adventure: a cat in boots and a feathered hat runs, jumps, stomps, swings a sword and floats with a spinning hat across four worlds.
- **Game controller** (arrow pad left, A/B right) in Block Drop 1.1 (A turn, B drop), Snake 1.1, 2048 1.1, Cheese Chase 1.1 (A sprint, B squeak), Turbo GP 1.1 (A turbo, B brake, boost strips and ⚡ pickups) and Brick Blaster.
- **Brick Blaster 2.0** rebuilt as a paddle game: aim, launch, bounce the ball off your paddle, numbered bricks, falling bonuses.
- **Hub**: two tabs, Play together (with the family leaderboard) and Play solo (with records).

## 1 Dec 2026 (12 games)
- **New: Sudoku 1.0** (Junior 6×6, Easy, Medium, Hard; notes, 3 hints, 3 mistakes; best times), **2048 1.0** (4×4, 5×5, 3×3; high scores) and **Brick Blaster 1.0** (aim and shoot balls at numbered bricks, move your base, ⊕ bonus balls).
- **Turbo GP 1.0** replaces Turbo Lanes: 3D road with curves and hills, five rivals, three laps, turbo boosts, three tracks.
- **Undo limit**: 5 undos per player in each game of Chess (1.4), Checkers (1.2) and Four in a Row (1.1); Minesweeper (1.1) allows 5 undos per game.
- **Hub**: four games per row (two on phones), 12 games, Sudoku best times in Records.

## 1 Dec 2026 (late night)
- **Three new arcade games**: **Cheese Chase 1.0** (maze game: a mouse eats crumbs and big cheese while four cats chase it; Easy/Normal, levels, bonus fruit), **Snake 1.0** (apples, golden stars, Slow/Normal/Fast, walls you pass through or solid walls) and **Turbo Lanes 1.0** (four-lane racing: dodge traffic, grab coins and shield stars, three hearts, five car colours).
- Arcade games share one Home/Records shell (`_src/shared/solo.js`). The hub shows their high scores side by side.

## 1 Dec 2026 (night)
- **Three new games**: **Four in a Row 1.0** (2 players or CPU Easy/Medium/Hard, hints, who's winning bar, ranking), **Minesweeper 1.0** (Easy/Medium/Hard, safe first dig, flag mode and press-and-hold, best times per player, one Undo after a mine) and **Block Drop 1.0** (falling gem blocks, levels, touch buttons and gestures, high scores per player).
- **Hub**: clear **Exit** button that leaves full screen and shows a goodbye screen; the Exit button inside every game does the same. New Records card with Minesweeper best times and Block Drop high scores.

## 1 Dec 2026 (evening)
- **Chess 1.3** and **Checkers 1.1**: who's winning bar under the board.
- Games open on their Home screen; inside Family Games, full screen stays on while switching games.

## 1 Dec 2026
- **Family Games hub 1.0**: one home for all games, family leaderboard, shared players.
- **Chess 1.2**: CPU Beginner a bit easier (halfway between Starter and the 1.1 Beginner); players shared with the other games; link back to all games.
- **Checkers 1.0**: Brazilian and English rules, kings, multi-jumps, CPU Easy/Medium/Hard, hints, ranking.
- **Treasure Trail 1.0**: dice race for 2 to 4 players with dolphins, sharks, octopuses and magic shells; CPU Easy/Medium/Hard; ranking.

## Chess history
- 1.1: stronger CPU Beginner, new CPU Starter level, version history.
- 1.0: themes, 3D wooden set, players, ranking, stats, clock, CPU levels, installable app.
