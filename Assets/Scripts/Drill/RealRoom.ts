import {InteractorTriggerType} from "InteractionKit.lspkg/Core/Interactor/Interactor"
import {IK} from "InteractionKit.lspkg/IK"
import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {TagMarker} from "./TagMarker"

/** True on Specs; false in the Lens Studio preview, where the virtual room stays exactly as authored. */
export function onDevice(): boolean {
  return !global.deviceInfoSystem.isEditor()
}

/**
 * Real glasses only; in the preview nothing here runs and the floor counts as found from the start.
 * Before Start: look at the floor, and the virtual room is placed on the real floor, its start spot
 * under you and facing the way you face. In Prepare: point at your own furniture and pinch to tag it,
 * and its label is pinned there. Decides nothing about the drill.
 */
@component
export class RealRoom extends BaseScriptComponent {
  @input controller: DrillController
  @input camera: SceneObject
  @input
  @hint("Room root; its origin is the virtual floor under the start spot")
  room: SceneObject
  @input
  @hint("In tagging order: table, shelf, window, sofa")
  markers: TagMarker[]

  floorFound = true
  private listeners: (() => void)[] = []
  private session: HitTestSession
  private floorHits: number[] = []
  private waiting = false
  private pinchOnUI: boolean[] = []

  onAwake(): void {
    if (!onDevice()) return
    this.floorFound = false
    const worldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule
    const options = HitTestSessionOptions.create()
    options.filter = true
    this.session = worldQuery.createHitTestSessionWithOptions(options)
    this.session.start() // no results until started
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  onFloorChange(fn: () => void): void {
    this.listeners.push(fn)
  }

  setFloorFound(found: boolean): void {
    this.floorFound = found
    this.listeners.forEach((fn) => fn())
  }

  /** Put the room's floor at floorY with its start spot under the eye, facing `forward` (flattened). */
  placeRoom(floorY: number, eye: vec3, forward: vec3): void {
    const flat = new vec3(forward.x, 0, forward.z).normalize()
    const t = this.room.getTransform()
    t.setWorldPosition(new vec3(eye.x, floorY, eye.z))
    t.setWorldRotation(quat.lookAt(flat.uniformScale(-1), vec3.up())) // the room's back wall (+Z) is behind you
    this.setFloorFound(true)
  }

  /** Tag the next untagged object at a real spot; its label is pinned just above it. */
  tagReal(at: vec3): void {
    const tagged = this.controller.sm.tagged
    const next = this.markers.filter((m) => tagged.indexOf(m.id) < 0)[0]
    if (!next) return
    next.pinLabel(at.add(new vec3(0, CONFIG.realLabelLift, 0)))
    this.controller.tag(next.id)
  }

  private onUpdate(): void {
    const s = this.controller.sm.state
    if (s === "Idle" && !this.floorFound) this.lookForFloor()
    this.watchPinches() // in every state, so a pinch that began on the Start button is never mistaken for a tag
  }

  /** Gaze ray: a few level hits well below the eyes, and their median becomes the floor. */
  private lookForFloor(): void {
    if (this.waiting) return
    const head = this.camera.getTransform()
    const eye = head.getWorldPosition()
    this.waiting = true
    this.session.hitTest(eye, eye.add(head.back.uniformScale(CONFIG.floorRayLength)), (hit) => {
      this.waiting = false
      if (!hit || this.floorFound || hit.normal.normalize().y < 0.9) return
      const below = eye.y - hit.position.y
      if (below < CONFIG.floorMinBelowEye || below > CONFIG.floorMaxBelowEye) return
      this.floorHits.push(hit.position.y)
      if (this.floorHits.length < CONFIG.floorSamples) return
      const sorted = this.floorHits.sort((a, b) => a - b)
      this.floorHits = []
      const now = this.camera.getTransform()
      this.placeRoom(sorted[Math.floor(sorted.length / 2)], now.getWorldPosition(), now.back)
    })
  }

  /** A pinch that starts on nothing virtual (no marker, no button) and lands on a real surface tags it. */
  private watchPinches(): void {
    const interactors = IK.InteractionManager.getTargetingInteractors()
    // shortcut: tracks interactors by list index; fine for one or two hands, revisit if the list reorders
    interactors.forEach((it, i) => {
      const pressed = it.currentTrigger !== InteractorTriggerType.None
      const wasPressed = it.previousTrigger !== InteractorTriggerType.None
      if (pressed && !wasPressed) this.pinchOnUI[i] = !!it.currentInteractable
      if (pressed || !wasPressed || this.pinchOnUI[i] || !it.startPoint || !it.endPoint) return
      if (this.controller.sm.state !== "Prepare") return
      this.session.hitTest(it.startPoint, it.endPoint, (hit) => {
        if (hit && this.controller.sm.state === "Prepare") this.tagReal(hit.position)
      })
    })
  }
}
