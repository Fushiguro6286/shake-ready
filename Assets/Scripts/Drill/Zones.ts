import {CONFIG} from "./Config"

// Invisible trigger zones on the room floor plane (room space, cm). Pure geometry, no scene access.
export type Zone = "start" | "doorway" | "exit" | "table" | null

export function inDoorway(x: number, z: number): boolean {
  const d = CONFIG.doorway
  return x >= d.minX && x <= d.maxX && z >= d.minZ && z <= d.maxZ
}

/** On the route from the start spot to the door, outside the start spot itself. */
export function onExitPath(x: number, z: number): boolean {
  if (Math.hypot(x, z) < CONFIG.exitPathClearance) return false
  const ex = CONFIG.exitPathEnd.x
  const ez = CONFIG.exitPathEnd.z
  const len2 = ex * ex + ez * ez
  const t = Math.max(0, Math.min(1, (x * ex + z * ez) / len2))
  return Math.hypot(x - t * ex, z - t * ez) <= CONFIG.exitPathHalfWidth
}

export function onStartSpot(x: number, z: number): boolean {
  return Math.hypot(x, z) <= CONFIG.startSpotRadius
}

/** Where a falling object landed. The doorway wins over the exit path where they overlap. */
export function impactZone(x: number, y: number, z: number, tableX: number, tableZ: number): Zone {
  const onTable =
    y >= CONFIG.tableTopHeight - 5 &&
    Math.abs(x - tableX) <= CONFIG.tableWidth / 2 &&
    Math.abs(z - tableZ) <= CONFIG.tableDepth / 2
  if (onTable) return "table"
  if (inDoorway(x, z)) return "doorway"
  if (onStartSpot(x, z)) return "start"
  if (onExitPath(x, z)) return "exit"
  return null
}
