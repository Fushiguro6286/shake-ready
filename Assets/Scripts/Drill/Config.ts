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

  // Table footprint (matches the 120 x 70 cm table mesh)
  tableWidth: 120,
  tableDepth: 70,

  // UI placement
  cardDistance: 100, // start/score/fail cards: 1 m ahead
  cardBelowEye: 15, // ... about 15 cm below eye level
  dropCueDistance: 100, // DROP cue: centre of view, 1 m away
  followSpeed: 6, // how quickly view-following UI catches up (higher = snappier)
  holdMeterLength: 20,
}
