@AGENTS.md

# Shake Ready: project spec

## The product
Shake Ready is an earthquake drill that runs in your own room on SPECS glasses. Your body is the controller: drop low, crawl under the table, hold on. You arm a drill, and at a random moment the room "shakes": a rumble builds, a lamp swings, books slide off a shelf. A DROP cue appears and the Lens checks that your head actually goes low. The nearest sturdy table lights up. You crawl under it and pinch and hold a ring on its leg until the shaking stops, while soft objects fall around you. Running for the door or standing in a doorway fails the drill and shows why. Afterwards, labels appear on the hazards in your room ("Anchor it to the wall"), and a ghost replay shows what would have happened to you in the doorway.

It has one room and three short stages: Prepare (about 30 s), Drill (about 60 s) and Fix (about 30 s), all built around one spatial moment.

Audience: families and students in earthquake-prone regions (about 59% of India's land), people who have just moved to one, schools, and parents teaching children. These are people who have only ever seen a poster.

## Contest constraints that shape every decision
- The contest is judged ONLY from a video of the Lens Studio preview, under 3 minutes long. Reviewers won't run the project. Everything must work in the preview with the mouse, WASD and Q/E, and the quake must play the same way every time so it records cleanly.
- It must be built with CLAD and the Lens Studio MCP. Create and inspect scene objects through the MCP, and generate 3D models and sounds with CLAD instead of importing outside assets. If you ever use pre-existing code or assets, tell me so I can disclose them in the README.
- The Technical criterion asks how well it's built and how well it uses CLAD, Lens Studio and the MCP. Passing LEAF tests for every done criterion are our strongest evidence. If you're unsure how LEAF tests are written or run, look it up in the CLAD and Lens Studio docs and in skills/plan-lens/references/ rather than guessing.

## Preview limits (see skills/plan-lens/references/ for the full list)
- Works well: walking (WASD), Q/E to move the head down and up, mouse-look; objects at real scale on the floor; pinch, grab and buttons (the mouse acts as one pinching hand); spatial sound, physics, animation, and CLAD-generated models and sounds.
- Needs a stand-in: recognising real furniture becomes pinching a marker to "tag" it; real surfaces become a virtual table; voice becomes a button.
- Can't be shown: two-hand or custom gestures, hand poses or hand speed; live camera vision; memory between sessions; two people sharing one Lens.
- So the only inputs are pinch, pinch-and-hold, and head position and height. No custom gestures.

## The room (real scale; Lens Studio world units are centimetres)
The player starts standing in the middle of the room, facing the table.
- Sturdy table: on the floor 1 m ahead. Top 120 x 70 cm, 75 cm high.
- Tall bookshelf: 1.5 m to the left.
- Pendant lamp: 1.2 m ahead at eye height. It swings.
- Window: on the right wall.
- Exit door: behind you to the right. Its frame is "the doorway".
- Bed or sofa: somewhere that doesn't block the route to the table (for example back-left).
Invisible trigger zones: the table footprint (for "under the table"), a doorway zone (inside the door frame) and an exit-path zone (the route from the start spot to the door).
Measure head height relative to the room floor, not raw camera Y. In Stage 0, log the preview camera's starting height so the thresholds are calibrated.

## UI placement and sizes
- Start card and score card: 1 m ahead, about 15 cm below eye level, about 40 x 25 cm.
- DROP cue: centre of view, about 1 m away, letters about 15 cm tall.
- Hold ring: on a table leg, about 0.4 m from the eyes when you're under the table, 12 cm across.
- Stop button: lower left of the view, gently following your gaze, big and easy to hit. Visible from the moment the drill flow starts.
- Hazard labels: on the object they describe, about 20 x 8 cm.
- If the table is out of view after the DROP cue, play a sound from its direction and show a small arrow pointing to it.

## Display rules (SPECS has a see-through display)
- Black renders as transparent. No dark panels. Use bright outlines and light text, readable at 1 m.
- During the drill, show one cue at a time: DROP, then the table glow, then the hold ring. Hazard labels appear only in Prepare and Fix.
- Never shake the camera. The real room can't shake, and camera shake makes people sick. Sell the shake with moving props, dust, a soft pulse at the edge of the view timed to the rumble, and spatial sound (the rumble from below, a thud at each impact point).
- Keep the edge pulse slow and soft (at most once per second). No flashing or strobing anywhere. Cap the overall volume.

## Architecture
- One TypeScript state machine owns all drill logic. Visuals, audio and UI only react to state changes; they never decide outcomes.
- States: Idle, Prepare, Armed, Shaking, Dropped, Covered, Holding, then Success or Fail(reason), then Debrief, Replay, and back to Idle.
- Fail reasons: no_drop, doorway, moved_to_exit, let_go.
- Stop works from every state. It returns to Idle, stops all audio, animations and timers, and resets the props.
- LEAF tests must be able to drive the state machine directly: set and read the state, simulate head height and position, simulate a pinch starting and ending on a target, and advance time.
- The quake is a scripted timeline stored as data: timed events saying which prop moves, how, and where it lands. Don't rely on loose physics for anything that matters. A few physics props for flavour are fine, as long as no logic depends on them. The same timeline drives the live drill, the ghost replay and the tests.
- Script the timeline so that at least one impact lands on the spot where you started, one in the doorway zone and one on the exit path, and several thud onto the tabletop while you're under it.
- Put every tunable value in one config file. Defaults to start from: drop height 80 cm; cover height 60 cm (head below this inside the table footprint counts as covered); drop timeout 5 s from the DROP cue; armed delay random between 30 and 90 s; demo-mode armed delay 5 s; quake length about 20 s (tune it so a full successful run fits in about 40 s of video); volume cap.

## The flow, step by step
1. Start card (Idle): what the drill is, a short content note, a low-intensity toggle, a demo-mode toggle, an "I can't drop" option (wheelchair, walker or bed) and a Start button.
2. Prepare (room audit): four glowing markers ask you to tag your sturdiest table, a tall shelf, the window, and the bed or sofa. Pinch each one and it gets a small label. On real glasses you'd point at your own furniture; in the preview, pinching a virtual stand-in replaces that. When all four are tagged, an "Arm drill" button appears.
3. Armed: a card says "A drill will start sometime in the next 30–90 seconds. Carry on." Demo mode starts the quake after 5 seconds.
4. Shaking: a rumble builds from below, the edge pulse starts, the lamp swings, books slide and dust falls. The DROP cue appears and the drop timer starts.
   - Head below 80 cm within 5 s: Dropped. The DROP cue hides and the table glows.
   - Head below 60 cm inside the table footprint: Covered. The hold ring appears on the leg.
   - Pinch and hold the ring: Holding. The hold meter fills until the shaking stops, then Success.
5. Fail states. Each one ends the quake and shows a one-line card with "Try again" and "Show me why" buttons:
   - no_drop (card title "Drop first"): "Drop before the quake drops you."
   - doorway: "Doorways don't protect you from falling objects."
   - moved_to_exit: "Moving during shaking is how most people get hurt."
   - let_go: "Hold on until the shaking stops."
6. Score card (on Success, at the table): seconds to drop and seconds to cover (both measured from the DROP cue), whether you held on for the whole quake, and hits avoided (impacts that landed where you started, in the doorway or on the exit path while you were covered).
7. Fix your room (Debrief): labels appear on the objects you tagged.
   - Shelf: "This fell where you were standing. Anchor it to the wall." (Script the timeline so this is true for the default start spot.)
   - Window: "Stay away from glass."
   - Table: "Good cover. Keep the space under it clear."
   - Bed or sofa: ask me for the wording, and use official guidance only.
8. Ghost replay: pinch "Show me why" and the identical quake replays. Two translucent, light-coloured ghost figures of you stand in the doorway and partway along the exit path. The same falling objects hit them, and each hit is marked with a red flash and a thud. There's no grading during the replay.
9. Again or done: a card says "Practise this twice a year." with Again and Done buttons.

## Options
- Low-intensity mode: fewer and slower props, a quieter rumble and no dust, for anyone who has lived through a real quake.
- "I can't drop" mode: replace the drop-and-crawl checks with CDC guidance. In a wheelchair: lock your wheels and protect your head and neck. In a bed or chair: cover up with blankets and pillows. Make the "cover" step a pinch-and-hold on a "Cover head and neck" ring instead of crawling. Show me the wording before finalising it.
- Demo mode: a 5-second armed delay for recording.

## Guardrails (non-negotiable)
- Opt-in only: the drill starts only after you arm it, and Stop is always in view.
- Falling objects are soft only: books, cushions, a lampshade. No injuries, screams, blood or rubble.
- Use official wording only: drop, cover, hold on; if you're inside, stay inside; don't run outside or stand in a doorway.
- Never claim it detects or predicts earthquakes, or that it replaces official drills.
- It's for your own space only, and nobody is recorded.

## Assets (generate with CLAD; light colours and bright outlines)
- Models: a low-poly table (120 x 70 x 75 cm), a tall bookshelf, books, cushions, a pendant lamp with a lampshade, a window, a door with a frame, a bed or sofa, a simple standing human figure for the ghosts (static, no rig) and dust particles.
- Sounds: a low rumble loop, soft thuds, a success chime, a "pop" for tagging and a gentle fail tone.

## Done criteria (each needs a LEAF test)
1. Pinching "Arm drill" in demo mode starts the quake within 5 seconds, with the rumble and at least five moving props.
2. Pressing Q to bring the head below 0.8 m within 5 seconds lights up the table. Not dropping in time shows the "Drop first" card.
3. Moving under the table and pinching and holding the leg ring fills the hold meter. Letting go early shows "Hold on until the shaking stops."
4. Walking into the doorway or toward the exit during the shaking ends the drill with the matching card.
5. After a successful drill, labels appear on the tagged shelf, window and table, and "Show me why" plays the ghost replay.
Extra tests: standing in the doorway fails the drill; letting go early fails the drill; Stop ends the drill from any state.

## Build stages (stop after each one and wait for me)
0. Spike: put the 75 cm table in the scene, lower the camera with Q under it, and check nothing clips. If it clips, make the table a little taller, or count "under the table" as head below 60 cm inside the footprint. Log the baseline camera height and report what you found.
1. Core loop: the room, the table, the head-drop check, the cover check, the hold ring and the score card. LEAF tests for criteria 2 and 3.
2. The shake: the quake timeline, props, dust, rumble, edge pulse, the trigger zones and the fail cards. LEAF tests for criteria 1 and 4, plus the doorway and letting-go tests.
3. Prepare and Fix: the tagging markers, then the hazard labels on the tagged objects.
4. Ghost replay. LEAF test for criterion 5.
5. Polish: sounds, demo mode, low-intensity mode, "I can't drop" mode, Stop from every state (with its LEAF test) and readable light colours.

## At the end of every stage
- Run all LEAF tests and give me a pass/fail table, plus any done criteria that still have no test.
- Tell me exactly what to try in the preview by hand (which keys to press and what to click) to check how it feels.
- Label each feature "logic proven" (a test covers it) or "feel unproven" (it needs my eyes in the preview).
- Make sure the project still opens and runs in the preview.
- Commit with a clear message.

## Working rules
- Work in small steps. Don't add features outside the brief and this spec without asking.
- Don't import outside assets or code without telling me.
- When an API detail is unclear, check the docs through the MCP and the skill pack instead of guessing.
- If something still fails after two attempts, stop and give me the options.
