// Every tunable value for Shake Ready lives here. Units: cm and seconds.
// Head heights are measured from the Room object's origin (the virtual floor), not raw camera Y.
// Stage 0 measured the preview camera at 150 cm above that floor.
export const CONFIG = {
  // Drill thresholds
  dropHeight: 80, // head below this counts as dropped
  coverHeight: 60, // head below this AND inside the table footprint counts as covered
  dropTimeout: 5, // seconds from the DROP cue to drop, else fail no_drop
  coverTimeout: 8, // seconds from dropping to get covered, else fail no_cover
  letGoGrace: 0.5, // a release only counts as letting go after this long (hand-tracking dropouts)
  quakeDuration: 20, // seconds of shaking; the DROP cue shows at second 0

  // Arming
  armedDelayMin: 30, // seconds; the drill starts at a random moment in this window
  armedDelayMax: 90,
  demoArmedDelay: 5, // demo mode: fixed delay so recordings are repeatable
  demoModeDefault: true, // shortcut: on until the Stage 5 start-card toggle exists

  // Trigger zones, room space (x right, z toward the back wall; the start spot is 0,0)
  startSpotRadius: 35, // impacts inside this landed "where you started"
  doorway: {minX: 105, maxX: 195, minZ: 215, maxZ: 262}, // inside the door frame on the back wall
  exitPathEnd: {x: 150, z: 225}, // the route runs from the start spot to just inside the door
  exitPathHalfWidth: 40,
  exitPathClearance: 50, // the first 50 cm around the start spot is not "on the exit path"
  tableTopHeight: 75,

  // Table footprint (matches the 120 x 70 cm table mesh)
  tableWidth: 120,
  tableDepth: 70,

  // UI placement
  cardDistance: 100, // start/score/fail cards: 1 m ahead
  cardBelowEye: 15, // ... about 15 cm below eye level
  dropCueDistance: 100, // DROP cue: centre of view, 1 m away
  followSpeed: 6, // how quickly view-following UI catches up (higher = snappier)
  holdMeterLength: 20,

  // Feel (visual/audio only; never decides outcomes)
  volumeCap: 0.8, // every sound's volume is multiplied by this
  rumbleVolume: 0.9,
  thudVolume: 0.8,
  failToneVolume: 0.6,
  beaconVolume: 0.7,
  beaconInterval: 1.5, // seconds between table pings while the table is out of view
  edgePulsePeriod: 1.25, // seconds; never faster than once per second
  edgePulseMaxAlpha: 0.35,
  dustCount: 40,

  // Ghost replay (visual only)
  ghostHitRadius: 40, // a landing this close (floor distance) to a ghost counts as hitting it
  ghostFlashTime: 0.8, // seconds for one soft red flash to fade; a single fade, never a strobe
  ghostColor: [0.35, 0.45, 0.55], // additive, so this reads as a faint light-blue figure
  ghostFlashColor: [0.9, 0.15, 0.1],
}
