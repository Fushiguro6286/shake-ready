# Shake Ready

An earthquake drill for SPECS glasses that runs in your own room. Your body is the controller: drop low, crawl under the table, hold on.

You arm a drill and the room "shakes". A rumble builds, the lamp swings and books slide off the shelf. A DROP cue appears and the Lens checks that your head actually goes low. The table lights up, you crawl under it, and you pinch and hold a ring on its leg until the shaking stops. Running for the door or standing in the doorway fails the drill and shows why. Afterwards, labels appear on the hazards you tagged, and a ghost replay shows what would have happened to you in the doorway.

It's for families and students in earthquake-prone regions (about 59% of India's land) who have only ever seen a poster.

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
- Don't press Q within 5 s → "Drop first".
- Walk back-right into the doorway → "Doorways don't protect you from falling objects."
- Walk toward the door → "Moving during shaking is how most people get hurt."
- Release the ring early → "Hold on until the shaking stops."

**Stop** (lower left of the view) ends the drill from any state.

## Video shot list (under 3 minutes)

| Time | Shot |
|---|---|
| 0:00–0:15 | Start card: what it is, the content note, the three options |
| 0:15–0:40 | Prepare: tag the four pieces of furniture |
| 0:40–1:15 | Arm, quake, drop, crawl under, hold the ring, score card |
| 1:15–1:35 | Fix your room: labels on the shelf, window, table and sofa |
| 1:35–2:05 | Show me why: the ghost replay in the doorway and on the exit path |
| 2:05–2:30 | Try again: walk into the doorway, show the fail card and the replay |
| 2:30–2:50 | The LEAF panel running the tests, all green |

The quake is a scripted timeline, so every take plays the same way.

## How it's built

- **One state machine owns all the logic.** It lives in `Assets/Scripts/Drill/DrillStateMachine.ts`, and visuals, audio and UI only react to it. The states are Idle, Prepare, Armed, Shaking, Dropped, Covered, Holding, Success or Fail, Debrief and Replay.
- **The quake is data.** It's a timeline in `QuakeTimeline.ts` that says which prop moves, how, and where it lands. The same timeline drives the live drill, the ghost replay and the tests, so there's no physics anything depends on.
- **Every value you can tune is in one file**, `Config.ts`: drop height 80 cm, cover height 60 cm, drop timeout 5 s, cover timeout 8 s, quake length 20 s, volume cap and so on.
- **Head height is measured from the room floor**, not from raw camera Y.
- **No camera shake.** The shake comes from moving props, dust, a soft edge pulse (at most once per second) and spatial sound. There are no dark panels, because black is transparent on SPECS.

### On real glasses
These parts only run on device, so the preview and the recording are unchanged:
- **Floor finding.** A setup card asks you to clear about 2 x 2 m and look at the floor. World Query finds it, and the virtual room is placed under you, facing the way you face. Start stays hidden until the floor is found.
- **Tagging your own furniture.** In Prepare you can point at your real furniture and pinch, and its label is pinned there.

None of this has been tested on actual Specs hardware yet.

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
- Low-intensity mode has fewer and gentler props, a quieter rumble and no dust, for anyone who has lived through a real quake.
