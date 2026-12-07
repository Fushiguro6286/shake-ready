# Shake Ready

![Shake Ready](devpost/thumbnail.png)

**An earthquake drill for SPECS glasses that runs in your own room.** Your body is the controller: drop low, crawl under the table, hold on.

## About

Most people learn what to do in an earthquake from a poster: drop, cover, hold on. Very few have ever practised it. When the ground really shakes, many people do what feels natural instead: they run for the door or stand in a doorway. Both are on the official list of things *not* to do.

Shake Ready turns the poster into a reflex. You arm a drill, carry on with your day, and at a random moment your room "shakes". A rumble builds from below, the lamp swings and books slide off the shelf. A big DROP appears, and the Lens checks that your head actually goes low. The nearest sturdy table lights up, you crawl under it, and you pinch and hold a ring on its leg until the shaking stops, while soft objects thud onto the tabletop above you.

If you run for the door or stand in the doorway instead, the drill ends and tells you why. Afterwards, labels appear on the hazards in your room ("This fell where you were standing. Anchor it to the wall."), and a ghost replay shows the same quake again, with ghost versions of you standing in the doorway and on the way to the exit, getting hit by the same falling objects.

### Who it's for
- Families and students in earthquake-prone regions. About 59% of India's land is earthquake-prone, and most people there have only ever seen a poster.
- People who have just moved somewhere with earthquakes.
- Schools, and parents teaching children.

### What makes it different
- **You practise with your body, not by reading.** The Lens measures your head height and position, so you only pass if you really drop and take cover.
- **It happens in your space.** You tag your own table, shelf, window and sofa, and the advice afterwards is about *your* room.
- **It shows you why.** The ghost replay makes "don't stand in a doorway" something you see, not something you're told.
- **It's built for everyone.** An "I can't drop" mode for wheelchair, walker or bed users, and a low-intensity mode for anyone who has lived through a real quake.

## How a drill plays

| | |
|---|---|
| ![Start card](docs/images/start.jpg) | **1. Start.** A short card explains the drill and gives a content note. Options: demo mode, low intensity, and "I can't drop". |
| ![Tag your room](docs/images/prepare.jpg) | **2. Prepare.** Pinch the glowing markers to tag your sturdiest table, a tall shelf, the window and the sofa. Then arm the drill. |
| ![DROP cue](docs/images/drop.jpg) | **3. The quake.** At a random moment in the next 30–90 seconds (5 s in demo mode) the room starts to shake. DROP appears: get your head below 80 cm within 5 seconds. |
| ![Hold the ring](docs/images/hold.jpg) | **4. Cover and hold on.** The table glows. Crawl under it, then pinch and hold the ring on its leg. The meter fills until the shaking stops. |
| ![Score card](docs/images/score.jpg) | **5. Score.** Seconds to drop, seconds to cover, whether you held on the whole time, and how many hits you avoided. |
| ![Ghost replay](docs/images/ghost.jpg) | **6. Show me why.** The identical quake replays. Ghosts of you stand in the doorway and on the exit path, and every hit on them is marked. |

After the score card, **Fix my room** puts advice labels on the things you tagged:
- **Shelf:** "This fell where you were standing. Anchor it to the wall."
- **Window:** "Stay away from glass."
- **Table:** "Good cover. Keep the space under it clear."
- **Sofa:** "Keep heavy things like pictures and mirrors away from where you sit or sleep."

The drill ends with "Practise this twice a year", plus Again and Done buttons.

## Try it in the Lens Studio preview

Open `specs.esproj` in Lens Studio 5.25 with the SPECS 27 preview. The mouse is your pinching hand.

| Input | What it does |
|---|---|
| Mouse look | Look around |
| W A S D | Walk (or crawl, while your head is low) |
| Q / E | Lower / raise your head |
| Click | Pinch a button or marker |
| Click and hold | Pinch and hold the ring |

### A full successful run (about 40 s)
1. On the start card, leave Demo mode On and click **Start**.
2. Click the four glowing markers: table, shelf, window, sofa. Then click **Arm drill**.
3. After 5 s the shaking starts and DROP appears. Hold **Q** until the table glows.
4. Keep your head low and walk forward with **W** until you're under the table. The ring appears on the leg.
5. Click and hold the ring until the shaking stops. The score card appears.
6. Click **Fix my room** to see the hazard labels, then **Show me why** to watch the ghost replay.

### Ways to fail (each shows its own card)
- Don't press Q within 5 s → "Drop first. Drop before the quake drops you."
- Walk back-right into the doorway → "Doorways don't protect you from falling objects."
- Walk toward the door → "Moving during shaking is how most people get hurt."
- Release the ring early → "Hold on until the shaking stops."

Every fail card has **Try again** and **Show me why**. **Stop** (lower left of the view) ends the drill from any state.

## Options

- **Demo mode:** the quake starts 5 seconds after you arm it, instead of at a random moment in the next 30–90 seconds.
- **Low intensity:** fewer and gentler props, a quieter rumble and no dust.
- **"I can't drop":** for wheelchair, walker or bed users. The crawl is replaced by CDC guidance (lock your wheels and protect your head and neck, or cover up with blankets and pillows) and a "Cover head and neck" ring to pinch and hold.

## How it's built

- **One state machine owns all the logic.** It lives in `Assets/Scripts/Drill/DrillStateMachine.ts`, and visuals, audio and UI only react to it. The states are Idle, Prepare, Armed, Shaking, Dropped, Covered, Holding, Success or Fail, Debrief and Replay. Fail reasons are no_drop, doorway, moved_to_exit and let_go.
- **The quake is data, not physics.** It's a timeline in `QuakeTimeline.ts` that says which prop moves, how, and where it lands. The same timeline drives the live drill, the ghost replay and the tests, so it plays the same way every time. It's scripted so that a book lands where you started, others land in the doorway and on the exit path, and several thud onto the tabletop while you're under it.
- **Every value you can tune is in one file**, `Config.ts`: drop height 80 cm, cover height 60 cm, drop timeout 5 s, cover timeout 8 s, quake length 20 s, volume cap and so on.
- **Head height is measured from the room floor**, not from raw camera height.
- **Designed for a see-through display.** Black renders as transparent on SPECS, so there are no dark panels: everything uses light text and bright outlines. Only one cue is shown at a time during the drill: DROP, then the table glow, then the hold ring.
- **No camera shake.** Your real room can't shake, and camera shake makes people sick. The shake comes from moving props, dust, a soft pulse at the edge of your view (at most once per second, never flashing) and spatial sound: the rumble from below and a thud at every impact.

### On real glasses
These parts only run on device, so the preview is unchanged:
- **Floor finding.** A setup card asks you to clear about 2 x 2 m and look at the floor. World Query finds it, and the virtual room is placed under you, facing the way you face. Start stays hidden until the floor is found.
- **Tagging your own furniture.** In Prepare you can point at your real furniture and pinch, and its label is pinned there.

None of this has been tested on actual SPECS hardware yet.

## Tests (LEAF)

All 18 scenarios pass in the Lens Studio preview. Tests drive the state machine directly: they set head height and position, simulate pinches and advance time.

| Done criterion | Scenarios |
|---|---|
| 1. Arm in demo mode starts the quake within 5 s, with the rumble and 5+ moving props | `crit1-arm-starts-quake` |
| 2. Q below 0.8 m within 5 s lights the table; not dropping shows "Drop first" | `crit2-drop-lights-table`, `crit2-no-drop-shows-drop-first` |
| 3. Holding the ring fills the meter; letting go shows "Hold on…" | `crit3-hold-fills-meter`, `crit3-let-go-shows-hold-on` |
| 4. Doorway or exit path ends the drill with the matching card | `crit4-doorway-card`, `crit4-exit-path-card` |
| 5. Labels appear after success; "Show me why" plays the ghost replay | `crit5-labels-and-replay` |
| Extra: doorway fails, letting go fails, Stop from every state | `extra-doorway-after-drop`, `extra-let-go-mid-quake`, `extra-stop-from-every-state` |
| Other checks | `extra-no-cover`, `extra-fail-show-me-why`, `timeline-impact-zones`, `score-hits-avoided`, `stage3-tag-and-fix`, `stage5-options`, `device-real-room` |

To run them, open the LEAF panel in Lens Studio, or use `run_leaf_scenario` through the Lens Studio MCP.

## Built with CLAD and the Lens Studio MCP

- Scene objects were created and inspected through the Lens Studio MCP (`scene-graphql`, `ExecuteEditorCode`). Tests were run with the MCP's LEAF tools.
- **3D models** (CLAD SPECS text-to-3D), in `Assets/GeneratedMeshes/`: book, bookshelf, cushion, lampshade and the ghost figure.
- **Sounds** (CLAD build-sfx, synthesised locally), in `Assets/GeneratedSFX/`: rumble loop, three thuds, tag pop, success chime, fail tone and table beacon.
- The table, lamp, window, door, sofa, ring, arrow and dust are simple meshes and materials built in the editor.

## Disclosures: pre-existing code and assets

Everything not listed here was written for this project.

| Item | Source |
|---|---|
| `Packages/InteractionKit.lspkg` (4.0.0), `UIKit.lspkg` (4.0.1), `Motion.lspkg`, `Icons.lspkg` | Lens Studio Asset Library (Snap). Used for pinch input and UI buttons. |
| `Packages/Leaf.lspkg` | Lens Studio Asset Library (Snap). LEAF test framework. |
| `Packages/AiPreviewAgentInspect.lspkg`, `AiPreviewAgentInteract.lspkg` | Installed by the Lens Studio / CLAD tooling for preview inspection. Not used by the Lens itself. |
| `Assets/Echopark.hdr`, `unlit.graphShader` | From the SPECS base project template and Lens Studio defaults. |

## Safety guardrails

- It's opt-in. The drill starts only after you arm it, and Stop is always in view.
- Only soft objects fall: books, cushions and a lampshade. There are no injuries, screams or rubble.
- The wording is official only. "Drop, cover, hold on" and the doorway advice follow Great ShakeOut / Earthquake Country Alliance guidance. The "I can't drop" guidance is adapted from CDC wording.
- It never claims to detect or predict earthquakes, or to replace official drills.
- Nobody is recorded. On glasses, World Query reads surface depth only, and nothing is stored or sent.

## What's next

- Test it on real SPECS glasses: how comfortable crouching is, hand tracking during the hold, and floor finding.
- A classroom mode, so a teacher can run the drill for a group.
- More languages, starting with Hindi.
