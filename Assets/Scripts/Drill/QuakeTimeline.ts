import {CONFIG} from "./Config"
import {impactZone, Zone} from "./Zones"

// The quake as data. The same timeline drives the live drill, the ghost replay and the tests.
// Positions are room space (cm, y = height above the floor); rotations are Euler degrees.
export type Vec = [number, number, number]

/** A prop that moves for the whole quake, scaled by intensity(t). */
export type Sway = {
  prop: string
  kind: "swing" | "rock" // swing: pendulum about its origin; rock: tilt about a pivot below its origin
  amplitude: number // degrees at full intensity
  period: number // seconds
  pivotDown?: number // rock only: cm below the origin
}

/** A soft prop that leaves its rest pose at `start` and lands at `to` after `duration` (one thud). */
/** flavour: decorative only; left out in low-intensity mode. */
export type Fall = {prop: string; start: number; duration: number; to: Vec; endRot: Vec; flavour?: boolean}

export type Impact = {prop: string; time: number; x: number; y: number; z: number; zone: Zone}

export const SWAYS: Sway[] = [
  // The lampshade lets go at t = 7.2, a multiple of half this period, so the swing is centred then.
  {prop: "Lamp", kind: "swing", amplitude: 9, period: 2.4},
  {prop: "Bookshelf", kind: "rock", amplitude: 2, period: 0.9, pivotDown: 90},
]

// Scripted so the doorway, the exit path and the start spot each take a hit, and four things
// thud onto the tabletop while you are under it. Ordered by start time.
export const FALLS: Fall[] = [
  {prop: "SofaCushion1", start: 2.5, duration: 0.6, to: [-150, 0, 120], endRot: [0, 25, 0], flavour: true},
  {prop: "ShelfBook4", start: 3.0, duration: 0.6, to: [-115, 2, 25], endRot: [90, 40, 0], flavour: true},
  {prop: "DoorBook1", start: 5.6, duration: 0.7, to: [150, 2, 232], endRot: [90, -20, 0]}, // doorway
  {prop: "SofaCushion2", start: 6.0, duration: 0.6, to: [-185, 0, 110], endRot: [0, -30, 0], flavour: true},
  {prop: "Lampshade", start: 7.2, duration: 0.45, to: [8, 75, -108], endRot: [0, 0, 12]}, // tabletop
  {prop: "ShelfBook1", start: 7.6, duration: 0.9, to: [5, 2, 8], endRot: [90, 70, 0]}, // start spot
  {prop: "ShelfBook2", start: 9.4, duration: 0.8, to: [-38, 77, -92], endRot: [90, 15, 0]}, // tabletop
  {prop: "DoorBook2", start: 10.2, duration: 0.8, to: [85, 2, 130], endRot: [90, 110, 0]}, // exit path
  {prop: "ShelfBook3", start: 12.0, duration: 0.8, to: [30, 77, -112], endRot: [90, -35, 0], flavour: true}, // tabletop
  {prop: "ShelfCushion", start: 14.0, duration: 0.8, to: [-20, 75, -80], endRot: [0, 20, 0]}, // tabletop
]

/** 0..1: builds over 2 s, holds, eases out over the last 5 s. */
export function intensity(t: number): number {
  const end = CONFIG.quakeDuration
  if (t <= 0 || t >= end) return 0
  if (t < 2) return t / 2
  if (t > end - 5) return (end - t) / 5
  return 1
}

/** Sway angle in degrees at time t. */
export function swayAngle(s: Sway, t: number): number {
  return s.amplitude * intensity(t) * Math.sin((2 * Math.PI * t) / s.period)
}

/** Every landing, tagged with the zone it hit. */
export function impacts(tableX: number, tableZ: number): Impact[] {
  return FALLS.map((f) => {
    const [x, y, z] = f.to
    return {prop: f.prop, time: f.start + f.duration, x, y, z, zone: impactZone(x, y, z, tableX, tableZ)}
  })
}

/** Landings in places a person might wrongly be: the start spot, the doorway, the exit path. */
export function dangerImpacts(tableX: number, tableZ: number): Impact[] {
  return impacts(tableX, tableZ).filter((i) => i.zone === "start" || i.zone === "doorway" || i.zone === "exit")
}

export const PROP_NAMES: string[] = SWAYS.map((s) => s.prop).concat(FALLS.map((f) => f.prop))
