---
status: approved
---

# Design brief: Shake Ready

<!-- Filled in by plan-lens from the learner's interview. Use the learner's words. Mark any value they didn't choose as (default). -->

## Why I'm making it
I saw the news of the Myanmar 2025 earthquake and kept wondering what I would actually do if the ground started shaking in my room. I honestly didn't know. I'd probably run for the door, which is exactly the wrong move. I only know "drop, cover, hold on" from posters, and I don't think my family or friends would know what to do either. I want something that makes you practise it with your body, in your own room, before it's real. About 59% of India's land is earthquake-prone, and most families and students there have never practised.

## The one spatial moment
I'm crouched under the table, pinching and holding the ring on the table leg while the hold meter fills. Seconds ago I was standing in the middle of my room: a low rumble built up from under the floor, the lamp started swinging, a big DROP appeared, I dropped, saw the table light up and crawled under it. Around me books slide off the shelf and land right where I was standing, a cushion falls in the doorway, and soft thuds land on the tabletop above my head. The edges of my view pulse gently with the rumble, but the room itself never shakes. Then the rumble fades, a chime plays, and my score appears. That's the moment it clicks: if I'd run for the door like I thought I would, those books would have hit me.

## Why it belongs on glasses
- Uses: draws in the world (the quake, falling objects and hazard labels happen in my room, on my furniture), leaves your body free (I actually drop, crawl and hold on), and shares your view (the drill happens from where I'm standing, in my own space).
- Why it's better than the phone or laptop version: you can't hold a phone while you drop and crawl under a table, and a poster teaches the words but not the reflex. On glasses my hands are free, my eyes stay up, and the hazards appear on my real furniture.

## Product or overlay
- Type: product (a drill trainer) that overlays my room.
- What the real version would sense: my real table, shelf, window, bed/sofa and door, and my head height.
- Stand-in for the preview: a fully virtual room at real scale, plus a short Prepare step. Four glowing markers ask me to tag my sturdiest table, a tall shelf, the window and the bed/sofa, and I pinch each one. On real glasses I'd point at my own furniture; in the preview, pinching the virtual piece stands in for that. The drill itself works fine as "just a room", so nothing in the drill logic depends on real furniture. Tagging matters for the ending: the Fix stage puts hazard labels on the things I tagged, and that's what makes it about MY room and not a generic game level.

## Where things live
- Where the user is looking during the main task: straight ahead at the table, then down at the hold ring on the table leg while crouched under it.
- Player start: standing in the middle of the room, facing the table.
- Sturdy table (the safe spot): on the floor 1 m ahead, top 120 x 70 cm, 75 cm high.
- Tall bookshelf (the main hazard): 1.5 m to the left; its books fall where I started.
- Pendant lamp: 1.2 m ahead at eye height; it swings, which sells the shake without moving the camera.
- Window: on the right wall (the "stay away from glass" lesson).
- Exit door with a frame: behind me to the right (the doorway and exit-path fail zones).
- Bed or sofa: back-left, out of the route to the table.
- Start card (Idle) and score card (after Success): 1 m ahead, about 15 cm below eye level, about 40 x 25 cm.
- DROP cue: centre of view, about 1 m away, letters about 15 cm tall.
- Hold ring: on the table leg, about 0.4 m from my eyes when I'm under the table, 12 cm across.
- Fail cards: same spot and size as the start card.
- Stop button: lower left of view, gently following my gaze, big and easy to hit.
- Hazard labels: on the object they describe, about 20 x 8 cm.
- "I can't drop" cover ring: about 0.4 m in front of me.
- Ghost figures (replay only): one in the doorway, one partway along the exit path.
- Look: no dark panels (black is transparent), bright outlines and light text.

## Hands and input
Inputs are only head height/position and pinch, no custom gestures.
- Tag furniture (Prepare): pinch each glowing marker.
- Buttons (Start, Arm drill, toggles, Try again, Show me why, Again, Done, Stop): pinch.
- Dropped: when the DROP cue appears, a 5 s timer starts. Head below 80 cm (measured from the room floor, not raw camera Y) within 5 s counts as dropped. In the preview that's pressing Q.
- Covered: head below 60 cm AND inside the table's footprint (an invisible trigger zone). Crawling = walking forward with WASD while keeping my head low. After dropping, I get 8 s to get covered.
- Holding: pinch and hold the ring (mouse press and hold). The hold meter fills until the shaking stops, then it's Success. A release only counts as letting go after 0.5 s (grace period for hand-tracking dropouts).
- All thresholds (80 cm, 60 cm, 5 s drop, 8 s cover, 0.5 s grace) live in one config file so I can tune them after checking the preview camera's starting height.
- One state machine decides everything; visuals and sound only react.
- Targets are big and highlight when aimed at.
- Voice: none.

### Fails
Each ends the quake and shows a one-line card with "Try again" and "Show me why":
- no_drop: head not below 80 cm within 5 s → "Drop first: Drop before the quake drops you."
- no_cover: dropped but not covered within 8 s → "Get under sturdy cover. If there's none, cover your head and neck with your arms."
- doorway: walk into the doorway zone during shaking → "Doorways don't protect you from falling objects."
- moved_to_exit: walk along the exit-path zone toward the door → "Moving during shaking is how most people get hurt."
- let_go: release the ring before the shaking stops → "Hold on until the shaking stops."

### "I can't drop" mode (wheelchair, walker or bed users)
- No drop or crawl, no head-height or table-zone checks.
- When the shaking starts, the DROP cue is replaced by a short instruction card:
  - Wheelchair or walker: "Lock your wheels. Bend forward and cover your head and neck with your arms. Hold on until the shaking stops."
  - Bed: "Stay in bed. Cover your head and neck with a pillow. Hold on until the shaking stops."
  - Chair: "Stay seated. Bend forward and cover your head and neck with your arms."
- Which of the three applies: picked on the start card when the "I can't drop" toggle is on (default).
- A "Cover head and neck" ring appears about 0.4 m in front of me. I have 5 s to pinch it, then hold it until the shaking stops, with the same hold meter and 0.5 s grace period.
- Fails: not pinching within 5 s → "Cover your head and neck first."; letting go early → "Hold on until the shaking stops."; walking into the doorway or exit path fails the same way.
- Score card shows seconds to cover and whether I held on the whole time.

## When things show
One cue at a time during the drill.
- Start card: shows at launch (Idle) with a short description, a content note, low-intensity, demo-mode and "I can't drop" toggles, and a Start button. Pinching Start hides the card and begins Prepare.
- Prepare markers and tag labels: show after Start; I tag all four (about 30 s).
- Arm drill button: Start and Arm drill are two different buttons. Arm drill only appears after all four items are tagged; pinching it starts the armed wait.
- Armed wait: the quake starts at a random moment 30–90 s after pinching Arm drill; in demo mode, within 5 s.
- DROP cue: appears when the shaking starts; hides as soon as I drop.
- Table glow: shows once I've dropped.
- Hold ring and hold meter: appear once I'm covered; hide when the shaking stops.
- Score card: after Success — seconds to drop, seconds to cover, whether I held on the whole time, and hits avoided — with "Show me why".
- Fail cards: when a fail fires.
- Hazard labels: only in Prepare and Fix, never during the drill. In Fix they sit on the tagged objects, e.g. on the shelf "This fell where you were standing. Anchor it to the wall."; on the window "Stay away from glass." (default wording); on the table "Good cover. Keep the space under it clear." (default wording); on the bed/sofa "If you're in bed when shaking starts, stay there and cover your head and neck with a pillow." (official guidance).
- Stop button: visible from the moment the drill flow starts, in every state, including the replay.
- Ghost replay: pinching "Show me why" (on a fail card, or on the score card after Success) replays the identical quake from the same scripted timeline: same rumble, same props, same landing spots. Two translucent, light-coloured ghost figures of me stand in the doorway and partway along the exit path. I watch from where I am; there's no grading. Each object that hits a ghost gets a soft red flash on the ghost and a thud from that spot; the shelf's books land where I started too. When the timeline ends, the rumble fades, the ghosts fade out, and a card says "Practise this twice a year." with Again and Done.
- If something needs attention out of view: if the table is out of view after the DROP cue, a sound plays from its direction and a small arrow at the edge of view points to it. In Fix, the same edge arrow points to any labelled object that's out of view. The window and door never need pointing to during the drill.

## Done criteria
Each one can be checked in Lens Studio's preview.
1. Pinching "Arm drill" in demo mode starts the quake within 5 s, with the rumble and at least five moving props.
2. Pressing Q to bring my head below 0.8 m within 5 s makes the table glow; not dropping in time shows the "Drop first" card.
3. Walking under the table with my head low and pinching and holding the leg ring fills the hold meter; letting go early shows "Hold on until the shaking stops."
4. Walking into the doorway or toward the exit during the shaking ends the drill with the matching fail card.
5. After a successful drill, labels appear on the tagged shelf, window and table, and "Show me why" plays the ghost replay.

Extra tests: Stop ends the drill from any state; dropping but not getting covered within 8 s shows the no_cover card.

## Out of scope
- Recognizing real furniture or real surfaces (the virtual room and tagging stand in).
- Shaking the camera or the room itself; only props move.
- Detecting or predicting earthquakes, or replacing official drills.
- Remembering tags or scores between sessions.
- Recording anyone; this is for your own space only.

## Risks and open questions
- Camera clipping under the 75 cm table when the head is lowered with Q; check on day one. If it clips, make the table a little taller or tune the 60 cm threshold in config.
- The preview camera's starting height is unknown, so the 80 cm / 60 cm thresholds need tuning once it's measured.
- Falls should run on a fixed scripted timeline so the drill plays the same every time and the ghost replay can reuse it; loose physics only for flavour.
- Low-intensity mode: fewer AND slower falling props, a quieter capped rumble, a softer edge pulse, and no dust. No flashing or strobing in any mode.
- Falling objects are soft (books, cushions, a lampshade); no injuries, screams, blood or rubble.
- On real glasses: clear the space first and never crawl under hard edges with limited vision; "cover" can be acted out. Feel unproven: comfort while crouching, real hand-tracking during the hold, real head-height accuracy.

## Build notes for CLAD
- Build for SPECS so it runs and can be demonstrated in Lens Studio's preview. No SPECS device is available.
- Use Spectacles Interaction Kit (SIK) and UI Kit for all interactions, so they work with the mouse in Interactive Preview and with LEAF.
- Build any stand-in exactly as described above, and keep it obvious in the scene.
- Use real-world scale in centimeters. Keep content inside the user's view during the main task.
- The display is additive: black renders as transparent. Don't rely on black or very dark content to be seen; keep text light and readable from where the user stands.
- Get the basic flow working first, then add detail.
- Write LEAF scenarios for each done criterion, run them in preview, and report which pass. Say which criteria have no test.
- Don't record, identify, or follow people.

## After the build: judge it
This part is for you, after CLAD finishes.

1. **Does it work?** Ask your agent which LEAF tests passed and which done criteria have no test.
2. **Walk around it.** Open the preview in Interactive Preview. Use WASD to move, Q and E to go down and up, and right-drag (or hold Shift) to look around. Clicking acts as a pinch. Stand where a user would and look at the task.
3. **Ask the three questions.**
   - Does it use what I'm looking at?
   - Does it put something in my space, where it belongs?
   - Does it free my hands or let me keep my eyes up?
   - Would it be just as good on a phone? If so, what would make it need the glasses?
4. **Check comfort.**
   - Everything I need is in view while I do the task. Nothing sits at the edges, behind me, or stuck to my face.
   - Every control is within reach of someone standing there.
   - Text reads easily from where I stand. No dark UI disappearing.
   - Things show when needed and get out of the way.
5. **Label what you know.** Write "logic proven" next to anything the tests and preview show working, and "feel unproven" next to anything only real glasses could tell you (comfort over time, real hand tracking, real recognition).
6. **Fix with design notes, not code.** Tell your agent what to change in design terms, for example: "Move the step card 15 cm lower and next to the pan. Make the Next button twice as big. Re-run the tests." If a fix takes under a minute, like nudging a panel, do it yourself in the scene.
7. **Submit.** Record a video under 3 minutes of your Lens in the preview, public on YouTube. Make your repo public with your Lens Studio project and this `devpost/` folder. Details are on the hackathon site: https://learn-specs.devpost.com/resources
