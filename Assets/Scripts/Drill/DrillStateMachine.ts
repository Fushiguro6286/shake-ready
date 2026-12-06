import {CONFIG} from "./Config"
import {dangerImpacts} from "./QuakeTimeline"
import {inDoorway, onExitPath} from "./Zones"

// Pure drill logic: no scene access. Visuals, audio and UI only react to onChange.
export type DrillState = "Idle" | "Prepare" | "Armed" | "Shaking" | "Dropped" | "Covered" | "Holding" | "Success" | "Fail" | "Debrief" | "Replay"
export type FailReason = "no_drop" | "no_cover" | "let_go" | "doorway" | "moved_to_exit"
/** Head position in room space: x/z on the floor plane, y = height above the floor (cm). */
export type Head = {x: number; y: number; z: number}
/** Room objects you tag in Prepare (on glasses: your own furniture; in the preview: virtual stand-ins). */
export type TagId = "table" | "shelf" | "window" | "sofa"
export const TAG_IDS: TagId[] = ["table", "shelf", "window", "sofa"]

const ACTIVE: DrillState[] = ["Shaking", "Dropped", "Covered", "Holding"]

export class DrillStateMachine {
  state: DrillState = "Idle"
  failReason: FailReason | null = null
  /** Seconds since the shaking (and the DROP cue) started. */
  quakeTime = 0
  dropTime = -1
  coverTime = -1
  holdStartTime = -1
  heldWholeTime = true
  /** Impacts on the start spot, doorway or exit path that landed after you were covered (set on Success). */
  hitsAvoided = 0
  /** Demo mode: fixed short armed delay for recording. */
  demoMode = CONFIG.demoModeDefault
  /** Low-intensity mode: gentler visuals and sound only; the logic is unchanged. */
  lowIntensity = false
  /** "I can't drop" mode: no drop or crawl; cover your head and neck and hold the ring in front of you. */
  cantDrop = false
  /** Seconds until the quake starts, chosen when the drill is armed. */
  armedDelay = 0
  armedTime = 0
  /** Tagged room objects. Kept across drills (same room), so Try again does not re-ask. */
  tagged: TagId[] = []
  /** Ghost replay: true once the replayed quake has played to the end. */
  replayDone = false
  private releaseTime = -1 // seconds since the ring was released; -1 = still held
  private listeners: ((state: DrillState) => void)[] = []

  /** tableX/tableZ: table centre in room space. */
  constructor(private tableX: number, private tableZ: number) {}

  onChange(fn: (state: DrillState) => void): void {
    this.listeners.push(fn)
  }

  get isActive(): boolean {
    return ACTIVE.indexOf(this.state) >= 0
  }

  /** Hold meter: fills from the moment you grab the ring until the shaking stops. */
  get holdProgress(): number {
    if (this.state === "Success") return 1
    if (this.holdStartTime < 0) return 0
    const span = CONFIG.quakeDuration - this.holdStartTime
    return span <= 0 ? 1 : Math.min(1, Math.max(0, (this.quakeTime - this.holdStartTime) / span))
  }

  isUnderTable(head: Head): boolean {
    return (
      Math.abs(head.x - this.tableX) < CONFIG.tableWidth / 2 && Math.abs(head.z - this.tableZ) < CONFIG.tableDepth / 2
    )
  }

  get allTagged(): boolean {
    return TAG_IDS.every((id) => this.tagged.indexOf(id) >= 0)
  }

  /** Start card: begin the room audit. */
  start(): void {
    if (this.state === "Idle") this.go("Prepare")
  }

  tag(id: TagId): void {
    if (this.state !== "Prepare" || this.tagged.indexOf(id) >= 0) return
    this.tagged.push(id)
    this.go("Prepare") // re-notify so views pick up the new tag
  }

  /** Opt-in: the quake starts only after arming, at a random moment (or after 5 s in demo mode). */
  arm(random: () => number = Math.random): void {
    if (this.state !== "Prepare" || !this.allTagged) return
    this.clear()
    this.armedDelay = this.demoMode
      ? CONFIG.demoArmedDelay
      : CONFIG.armedDelayMin + random() * (CONFIG.armedDelayMax - CONFIG.armedDelayMin)
    this.go("Armed")
  }

  /** Score card: on to fixing your room. */
  debrief(): void {
    if (this.state === "Success") this.go("Debrief")
  }

  /** "Show me why": the identical quake again, with no grading. */
  replay(): void {
    if (this.state !== "Fail" && this.state !== "Debrief") return
    this.clear()
    this.go("Replay")
  }

  /** Back to Idle from any state (Stop, Try again, Done). */
  reset(): void {
    this.clear()
    this.go("Idle")
  }

  pinchStart(target: string): void {
    if (target !== "ring") return
    if (this.state === "Covered") {
      if (this.cantDrop) this.coverTime = this.quakeTime // covering your head is the cover step
      this.holdStartTime = this.quakeTime
      this.go("Holding")
    } else if (this.state === "Holding") {
      this.releaseTime = -1 // re-grabbed within the grace period
    }
  }

  pinchEnd(target: string): void {
    if (target !== "ring" || this.state !== "Holding" || this.releaseTime >= 0) return
    this.releaseTime = 0
    this.heldWholeTime = false
  }

  update(dt: number, head: Head): void {
    if (this.state === "Armed") {
      this.armedTime += dt
      if (this.armedTime >= this.armedDelay) this.go(this.cantDrop ? "Covered" : "Shaking")
      return
    }
    if (this.state === "Replay") {
      if (this.replayDone) return
      this.quakeTime = Math.min(CONFIG.quakeDuration, this.quakeTime + dt) // the head is ignored: no grading
      if (this.quakeTime >= CONFIG.quakeDuration) {
        this.replayDone = true
        this.go("Replay") // re-notify so views show the wrap-up card
      }
      return
    }
    if (!this.isActive) return
    this.quakeTime += dt
    const t = this.quakeTime
    // Moving toward the way out during shaking fails from any quake state.
    if (inDoorway(head.x, head.z)) return this.fail("doorway")
    if (onExitPath(head.x, head.z)) return this.fail("moved_to_exit")
    switch (this.state) {
      case "Shaking":
        if (head.y < CONFIG.dropHeight) {
          this.dropTime = t
          this.go("Dropped")
        } else if (t >= CONFIG.dropTimeout) this.fail("no_drop")
        break
      case "Dropped":
        if (head.y < CONFIG.coverHeight && this.isUnderTable(head)) {
          this.coverTime = t
          this.go("Covered")
        } else if (t - this.dropTime >= CONFIG.coverTimeout) this.fail("no_cover")
        break
      case "Covered":
        // Covered but never grabbed the ring before the shaking stopped.
        if (t >= CONFIG.quakeDuration) this.fail("let_go")
        break
      case "Holding":
        // A release still inside its grace period does not count yet.
        if (t >= CONFIG.quakeDuration) {
          this.hitsAvoided = dangerImpacts(this.tableX, this.tableZ).filter((i) => i.time >= this.coverTime).length
          this.go("Success")
        }
        else if (this.releaseTime >= 0) {
          this.releaseTime += dt
          if (this.releaseTime >= CONFIG.letGoGrace) this.fail("let_go")
        }
        break
    }
  }

  private clear(): void {
    this.failReason = null
    this.quakeTime = 0
    this.dropTime = -1
    this.coverTime = -1
    this.holdStartTime = -1
    this.heldWholeTime = true
    this.hitsAvoided = 0
    this.armedDelay = 0
    this.armedTime = 0
    this.releaseTime = -1
    this.replayDone = false
  }

  private fail(reason: FailReason): void {
    this.failReason = reason
    this.go("Fail")
  }

  private go(state: DrillState): void {
    this.state = state
    this.listeners.forEach((fn) => fn(state))
  }
}
