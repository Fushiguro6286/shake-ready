import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {DrillState} from "./DrillStateMachine"
import {Fall, FALLS, swayAngle, SWAYS, Vec} from "./QuakeTimeline"

const DEG = Math.PI / 180
const ARC = 15 // cm of extra lift on each fall so it reads as tossed, not slid
const QUAKE_STATES: DrillState[] = ["Shaking", "Dropped", "Covered", "Holding", "Success", "Replay"]
const SETTLE_DAMPING = 3 // after a fail, sways die out at this rate (1/s)

// roomPos/roomRot: the rest pose in room space, so it stays right if the room is placed on a real floor
type Rest = {obj: SceneObject; localPos: vec3; localRot: quat; roomPos: vec3; roomRot: quat}

/**
 * Poses the props from the quake timeline. Stateless in time: pose(t) depends only on t, so the live
 * drill, the replay and the tests all see the same quake. Reacts to the drill; decides nothing.
 */
@component
export class QuakePlayer extends BaseScriptComponent {
  @input controller: DrillController
  @input
  @hint("Room root: props are found by name under it; its origin is the floor")
  room: SceneObject

  private rest: {[name: string]: Rest} = {}
  private lastT = 0
  private posed = false
  private settleTime = 0 // seconds since a fail stopped the quake clock
  private impactListeners: ((fall: Fall, worldPos: vec3) => void)[] = []

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.captureRest())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  /** Fires once per landing, at the landing point. */
  onImpact(fn: (fall: Fall, worldPos: vec3) => void): void {
    this.impactListeners.push(fn)
  }

  apply(t: number): void {
    if (t < this.lastT) this.lastT = 0 // time went back: replay from the start
    const falls = this.falls()
    for (const s of SWAYS) this.applySway(s.prop, s.kind, this.swayScale() * swayAngle(s, t), s.pivotDown || 0)
    for (const f of falls) this.applyFall(f, t)
    for (const f of falls) {
      const land = f.start + f.duration
      if (land > this.lastT && land <= t) {
        const p = this.toWorld(f.to)
        this.impactListeners.forEach((fn) => fn(f, p))
      }
    }
    this.lastT = t
    this.posed = true
  }

  /** Every prop back where it started. */
  restore(): void {
    for (const name in this.rest) {
      const r = this.rest[name]
      const t = r.obj.getTransform()
      t.setLocalPosition(r.localPos)
      t.setLocalRotation(r.localRot)
    }
    this.lastT = 0
    this.posed = false
  }

  /** Test helper: the scene object for a timeline prop. */
  prop(name: string): SceneObject | null {
    return this.rest[name] ? this.rest[name].obj : null
  }

  private onUpdate(): void {
    const sm = this.controller.sm
    if (sm.state === "Fail") {
      this.settleTime += getDeltaTime()
      this.settle(sm.quakeTime, this.settleTime)
      return
    }
    this.settleTime = 0
    if (QUAKE_STATES.indexOf(sm.state) >= 0) this.apply(sm.quakeTime)
    else if (this.posed) this.restore()
  }

  /**
   * A fail stops the quake clock at failT. Rather than freeze props mid-air, let anything already
   * falling land and let the sways die out. Nothing new starts falling and no thuds fire.
   */
  private settle(failT: number, dt: number): void {
    const k = this.swayScale() * Math.exp(-SETTLE_DAMPING * dt)
    for (const s of SWAYS) this.applySway(s.prop, s.kind, k * swayAngle(s, failT + dt), s.pivotDown || 0)
    for (const f of this.falls()) this.applyFall(f, f.start <= failT ? failT + dt : failT)
    this.lastT = failT
    this.posed = true
  }

  private falls(): Fall[] {
    return this.controller.sm.lowIntensity ? FALLS.filter((f) => !f.flavour) : FALLS
  }

  private swayScale(): number {
    return this.controller.sm.lowIntensity ? CONFIG.lowSway : 1
  }

  private captureRest(): void {
    const names = SWAYS.map((s) => s.prop).concat(FALLS.map((f) => f.prop))
    for (const name of names) {
      const obj = findByName(this.room, name)
      if (!obj) {
        print("[QuakePlayer] missing prop: " + name)
        continue
      }
      const t = obj.getTransform()
      const room = this.room.getTransform()
      this.rest[name] = {
        obj,
        localPos: t.getLocalPosition(),
        localRot: t.getLocalRotation(),
        roomPos: room.getInvertedWorldTransform().multiplyPoint(t.getWorldPosition()),
        roomRot: room.getWorldRotation().invert().multiply(t.getWorldRotation()),
      }
    }
  }

  private applySway(name: string, kind: "swing" | "rock", angleDeg: number, pivotDown: number): void {
    const r = this.rest[name]
    if (!r) return
    // Both sway side to side about the room's z axis (left-right as seen from the start spot).
    // shortcut: assumes the prop's parent is not rotated; fine for the Room's direct children.
    const q = quat.angleAxis(angleDeg * DEG, vec3.forward())
    const t = r.obj.getTransform()
    t.setLocalRotation(q.multiply(r.localRot))
    if (kind === "rock") {
      const up = new vec3(0, pivotDown, 0)
      t.setLocalPosition(r.localPos.sub(up).add(q.multiplyVec3(up)))
    } else t.setLocalPosition(r.localPos)
  }

  private applyFall(f: Fall, t: number): void {
    const r = this.rest[f.prop]
    if (!r) return
    const tr = r.obj.getTransform()
    if (t < f.start) {
      tr.setLocalPosition(r.localPos)
      tr.setLocalRotation(r.localRot)
      return
    }
    const u = Math.min(1, (t - f.start) / f.duration)
    const to = this.toWorld(f.to)
    const from = this.room.getTransform().getWorldTransform().multiplyPoint(r.roomPos)
    // Horizontal moves at constant speed; height accelerates like a drop, with a small toss.
    const y = from.y + (to.y - from.y) * u * u + ARC * 4 * u * (1 - u)
    tr.setWorldPosition(new vec3(from.x + (to.x - from.x) * u, y, from.z + (to.z - from.z) * u))
    const fromRot = this.room.getTransform().getWorldRotation().multiply(r.roomRot)
    tr.setWorldRotation(quat.slerp(fromRot, this.toWorldRot(f.endRot), u))
  }

  private toWorld(p: Vec): vec3 {
    return this.room.getTransform().getWorldTransform().multiplyPoint(new vec3(p[0], p[1], p[2]))
  }

  private toWorldRot(e: Vec): quat {
    const local = quat.fromEulerAngles(e[0] * DEG, e[1] * DEG, e[2] * DEG)
    return this.room.getTransform().getWorldRotation().multiply(local)
  }
}

function findByName(root: SceneObject, name: string): SceneObject | null {
  if (root.name === name) return root
  for (let i = 0; i < root.getChildrenCount(); i++) {
    const found = findByName(root.getChild(i), name)
    if (found) return found
  }
  return null
}
