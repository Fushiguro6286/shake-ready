## Inspiration
I saw the news of the 2025 Myanmar earthquake and kept wondering what I would actually do if the ground started shaking in my room. I honestly didn't know. I'd probably run for the door, which is exactly the wrong move. I only know "drop, cover, hold on" from posters, and I don't think my family or friends would know what to do either.

About 59% of India's land is earthquake-prone, and most families and students there have never practised. I wanted something that makes you practise with your body, in your own room, before it's real.

## What it does
Shake Ready is an earthquake drill for SPECS glasses. Your body is the controller.

1. **Prepare.** Four glowing markers ask you to tag your sturdiest table, a tall shelf, the window and the sofa.
2. **Arm.** The drill starts at a random moment in the next 30–90 seconds (5 seconds in demo mode), so it catches you off guard the way a real quake would.
3. **Drill.** A rumble builds from below, the lamp swings and books slide off the shelf. A big DROP appears, and the Lens checks that your head actually goes below 80 cm within 5 seconds. The table lights up, you crawl under it, and you pinch and hold a ring on its leg while the hold meter fills. Soft objects thud onto the tabletop above you.
4. **Fail, and see why.** If you run for the door or stand in the doorway, the drill ends and tells you why. "Doorways don't protect you from falling objects." "Moving during shaking is how most people get hurt."
5. **Fix your room.** Labels appear on the things you tagged. On the shelf: "This fell where you were standing. Anchor it to the wall."
6. **Show me why.** The identical quake replays, with two ghost versions of you standing in the doorway and on the way to the exit. You watch the same books and cushions hit them.

The room itself never shakes. Camera shake makes people sick, and your real room can't shake anyway. The shake comes from moving props, dust, a soft pulse at the edge of your view and spatial sound.

It also has options:
- **"I can't drop" mode** for wheelchair, walker or bed users. It replaces the crawl with CDC guidance and a "Cover head and neck" ring.
- **Low-intensity mode** for anyone who has lived through a real quake: fewer props, a quieter rumble and no dust.
- **A Stop button** that's always in view.

## How I built it
- **Lens Studio 5.25** for SPECS, in TypeScript, with **CLAD** and the **Lens Studio MCP**. I worked with Claude Code: scene objects were created and inspected through the MCP, and every 3D model and sound was generated with CLAD.
  - **Models (CLAD SPECS text-to-3D):** the bookshelf, books, cushions, lampshade and the ghost figure.
  - **Sounds (CLAD build-sfx):** the rumble loop, thuds, tag pop, success chime and fail tone, all synthesised locally.
- **One state machine owns all the logic.** It runs Idle, Prepare, Armed, Shaking, Dropped, Covered, Holding, Success or Fail, Debrief and Replay. Visuals, audio and UI only react to it; they never decide anything.
- **The quake is data, not physics.** It's a scripted timeline that says which prop moves, how, and where it lands. The same timeline drives the live drill, the ghost replay and the tests, so it plays the same every time. I scripted it so a book lands where you started, others land in the doorway and on the exit path, and several thud onto the tabletop.
- **Head height is measured from the room floor**, not from raw camera height.
- **Every value you can tune** (drop height, cover height, timeouts, volume cap) lives in one config file.
- **18 LEAF tests pass in the preview**, covering every done criterion. They drive the state machine directly: they set head height and position, simulate pinches and advance time. They cover dropping, covering, holding, letting go, the doorway, the exit path, the labels, the ghost replay, the options, and Stop from every state.
- **On real glasses**, the Lens finds your floor with World Query. A setup card asks you to clear about 2 x 2 m, and the virtual room is then placed under you, facing the way you face. You can also point at your own furniture and pinch to tag it. This hasn't been tested on actual hardware yet.

## Challenges I ran into
- **A see-through display.** Black renders as transparent on SPECS, so there are no dark panels. Everything uses light text and bright outlines.
- **Selling an earthquake without shaking anything.** I had to make it feel intense using only props, sound and a gentle edge pulse, with no flashing or strobing.
- **Fitting under a 75 cm table.** In the first spike I checked that the camera could get under the table without clipping, and measured the preview's starting eye height (150 cm) to set the drop and cover thresholds.
- **Making it play the same every time.** The contest is judged from a video, so loose physics was out. The scripted timeline solved that and also gave me the ghost replay for free.
- **Generating a human figure.** The text-to-3D generator refused a "human figure" prompt, but "a stylized low-poly statue of a person in a plain jumpsuit" worked for the ghosts.
- **Keeping it safe and accurate.** Only soft objects fall, and all the wording comes from official guidance (Great ShakeOut / Earthquake Country Alliance, CDC). It never claims to detect or predict earthquakes.

## Accomplishments that I'm proud of
- The moment it clicks: you're crouched under the table holding on, and the books land exactly where you were standing.
- Every done criterion has a passing automated test.
- The "I can't drop" mode, so people who can't crawl under a table can still practise.

## What I learned
- You learn a reflex by doing it, not by reading about it.
- How to design for a see-through display and for comfort: one cue at a time, no camera shake, and big targets.
- How to drive a whole Lens Studio build through CLAD and the MCP, and how to prove it works with LEAF tests instead of just eyeballing it.

## What's next for Shake Ready
- Test it on real SPECS glasses: how comfortable crouching is, hand tracking during the hold, and floor finding.
- Classroom mode, so a teacher can run the drill for a group.
- More languages, starting with Hindi.
