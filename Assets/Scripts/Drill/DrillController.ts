import {DrillStateMachine, Head, TagId} from "./DrillStateMachine"

/**
 * Owns the drill state machine and feeds it the head position every frame.
 * Test hooks (used by LEAF): simulatedHead, manualTime + advance(), and the sm itself.
 */
@component
export class DrillController extends BaseScriptComponent {
  @input camera: SceneObject
  @input
  @hint("Room root; its origin is the virtual floor")
  room: SceneObject
  @input table: SceneObject

  sm: DrillStateMachine
  /** Test hook: when set, used instead of the camera (room space, y = height above floor). */
  simulatedHead: Head | null = null
  /** Test hook: when true the clock only moves through advance(). */
  manualTime = false

  onAwake(): void {
    const roomPos = this.room.getTransform().getWorldPosition()
    const tablePos = this.table.getTransform().getWorldPosition()
    this.sm = new DrillStateMachine(tablePos.x - roomPos.x, tablePos.z - roomPos.z)
    this.createEvent("UpdateEvent").bind(() => {
      if (!this.manualTime) this.sm.update(getDeltaTime(), this.head())
    })
  }

  head(): Head {
    if (this.simulatedHead) return this.simulatedHead
    const p = this.toRoom(this.camera.getTransform().getWorldPosition())
    return {x: p.x, y: p.y, z: p.z}
  }

  /** World point to room space (y = height above the floor); on glasses the room may be moved and turned. */
  toRoom(world: vec3): vec3 {
    return this.room.getTransform().getInvertedWorldTransform().multiplyPoint(world)
  }

  /** Test hook: step the clock by `seconds` in small frames. */
  advance(seconds: number): void {
    let left = seconds
    while (left > 1e-6) {
      const dt = Math.min(0.05, left)
      this.sm.update(dt, this.head())
      left -= dt
    }
  }

  start(): void {
    this.sm.start()
  }

  tag(id: TagId): void {
    this.sm.tag(id)
  }

  arm(): void {
    this.sm.arm()
  }

  debrief(): void {
    this.sm.debrief()
  }

  replay(): void {
    this.sm.replay()
  }

  /** Practise again: back to Prepare (tags are kept, so Arm is ready). */
  again(): void {
    this.sm.reset()
    this.sm.start()
  }

  /** Table centre in room space (for zone checks and the timeline). */
  get tableXZ(): {x: number; z: number} {
    const p = this.table.getTransform().getWorldPosition().sub(this.room.getTransform().getWorldPosition())
    return {x: p.x, z: p.z}
  }

  reset(): void {
    this.sm.reset()
  }

  pinchStart(target: string): void {
    this.sm.pinchStart(target)
  }

  pinchEnd(target: string): void {
    this.sm.pinchEnd(target)
  }
}
