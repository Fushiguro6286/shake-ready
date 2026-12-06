import {Card} from "./Card"
import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {DrillState, FailReason, TAG_IDS, TagId} from "./DrillStateMachine"
import {onDevice, RealRoom} from "./RealRoom"
import {TAG_TEXT} from "./TagMarker"

const FAIL_TEXT: Record<FailReason, string> = {
  no_drop: "Drop first\nDrop before the quake drops you.",
  no_cover: "Get under sturdy cover. If there's none, cover your head and neck with your arms.",
  let_go: "Hold on until the shaking stops.",
  doorway: "Doorways don't protect you from falling objects.",
  moved_to_exit: "Moving during shaking is how most people get hurt.",
}

// "I can't drop" guidance, adapted from the CDC wording in the spec; approved by the user 2026-12-06.
const COVER_TEXT =
  "Cover head and neck\nWheelchair: lock your wheels and protect your head and neck.\nBed or chair: cover up with blankets and pillows.\nPinch and hold the ring until the shaking stops."

const START_TEXT =
  "Shake Ready\nA practice earthquake drill in your room. When the shaking starts: drop, cover, hold on.\nContent note: rumbling sounds and soft objects falling.\nPractice only. This does not detect earthquakes."
// Real glasses only, until the floor is found.
const SETUP_TEXT = "Shake Ready setup\nClear a space of about 2 x 2 m around you.\nThen look at the floor in front of you."

const onOff = (b: boolean) => (b ? "On" : "Off")

/** Reacts to drill state: one cue at a time (DROP, then table glow, then hold ring). Decides nothing. */
@component
export class DrillView extends BaseScriptComponent {
  @input controller: DrillController
  @input camera: SceneObject
  @input startCard: Card
  @input prepareCard: Card
  @input armedCard: Card
  @input scoreCard: Card
  @input failCard: Card
  @input debriefCard: Card
  @input replayCard: Card
  @input dropCue: SceneObject
  @input tableGlow: SceneObject
  @input holdRing: SceneObject
  @input holdMeter: SceneObject
  @input holdMeterFill: SceneObject
  @input
  @hint("\"I can't drop\" mode: ring floating in front of you, with its guidance text")
  coverRing: SceneObject
  @input coverText: Text
  @input
  @hint("Real-glasses floor finding and furniture tagging")
  realRoom: RealRoom

  private last: DrillState | null = null

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private onStart(): void {
    const sm = this.controller.sm
    sm.onChange((s) => this.render(s))
    this.realRoom.onFloorChange(() => this.render(sm.state))
    this.startCard.addOption("CantDropToggle", () => "I can't drop (wheelchair, walker, bed): " + onOff(sm.cantDrop), () => {
      sm.cantDrop = !sm.cantDrop
    })
    this.startCard.addOption("LowIntensityToggle", () => "Low intensity: " + onOff(sm.lowIntensity), () => {
      sm.lowIntensity = !sm.lowIntensity
    })
    this.startCard.addOption("DemoToggle", () => "Demo mode (starts in 5 s): " + onOff(sm.demoMode), () => {
      sm.demoMode = !sm.demoMode
    })
    this.coverText.text = COVER_TEXT
    this.debriefCard.setText(
      "Fix your room\nThe labels show what to fix before a real quake.\nPinch Show me why to see what would have hit you elsewhere.",
    )
    this.startCard.onButton(() => this.controller.start())
    this.prepareCard.onButton(() => this.controller.arm())
    this.failCard.onButton(() => this.controller.reset())
    this.failCard.onButton2(() => this.controller.replay())
    this.scoreCard.onButton(() => this.controller.debrief())
    this.debriefCard.onButton(() => this.controller.replay())
    this.debriefCard.onButton2(() => this.controller.reset())
    this.replayCard.onButton(() => this.controller.again())
    this.replayCard.onButton2(() => this.controller.reset())
    this.render(sm.state)
  }

  private render(s: DrillState): void {
    const sm = this.controller.sm
    const head = this.camera.getTransform()
    this.dropCue.enabled = s === "Shaking"
    if (s === "Shaking") this.snapDropCue()
    this.tableGlow.enabled = s === "Dropped"
    const ring = s === "Covered" || s === "Holding"
    this.holdRing.enabled = ring && !sm.cantDrop
    this.holdMeter.enabled = ring && !sm.cantDrop
    const cover = ring && sm.cantDrop
    if (cover && !this.coverRing.enabled) this.placeCoverRing(head)
    this.coverRing.enabled = cover

    if (s === "Idle") {
      const ready = this.realRoom.floorFound
      this.startCard.setText(ready ? START_TEXT : SETUP_TEXT)
      this.startCard.setButtonVisible(ready) // Start waits for the floor
      this.startCard.show(head)
    } else this.startCard.hide()

    if (s === "Prepare") {
      const n = sm.tagged.length
      this.prepareCard.setText(
        "Tag your room\nPinch the glowing markers on your sturdiest table, a tall shelf, the window and the sofa.\nTagged: " +
          n +
          " of 4" +
          this.realTagHint(sm.tagged),
      )
      this.prepareCard.setButtonVisible(sm.allTagged)
      if (this.last !== "Prepare") this.prepareCard.show(head) // don't jump to the head on every tag
    } else this.prepareCard.hide()

    if (s === "Debrief") this.debriefCard.show(head)
    else this.debriefCard.hide()

    if (s === "Replay") {
      this.replayCard.setText(
        sm.replayDone
          ? "Practise this twice a year."
          : "Show me why: the same quake again.\nTurn toward the door. The ghosts show where you might have stood.",
      )
      this.replayCard.setButtonVisible(sm.replayDone)
      if (this.last !== "Replay") this.replayCard.show(head) // the wrap-up text changes in place, no jump
    } else this.replayCard.hide()

    if (s === "Armed") {
      this.armedCard.setText(
        sm.demoMode
          ? "Drill armed (demo mode).\nThe shaking starts in a few seconds. Carry on."
          : "Drill armed.\nA drill will start sometime in the next 30–90 seconds. Carry on.",
      )
      this.armedCard.show(head)
    } else this.armedCard.hide()

    if (s === "Success") {
      this.scoreCard.setText(
        "Drill complete\n" +
          (sm.cantDrop
            ? "Seconds to cover head and neck: " + sm.coverTime.toFixed(1)
            : "Seconds to drop: " + sm.dropTime.toFixed(1) + "\nSeconds to cover: " + sm.coverTime.toFixed(1)) +
          "\nHeld on the whole time: " +
          (sm.heldWholeTime ? "Yes" : "No, you slipped briefly") +
          "\nHits avoided: " +
          sm.hitsAvoided,
      )
      this.scoreCard.show(head)
    } else this.scoreCard.hide()

    if (s === "Fail" && sm.failReason) {
      this.failCard.setText(FAIL_TEXT[sm.failReason])
      this.failCard.show(head)
    } else this.failCard.hide()
    this.last = s
  }

  private onUpdate(): void {
    if (this.dropCue.enabled) this.followDropCue(Math.min(1, getDeltaTime() * CONFIG.followSpeed))
    if (this.holdMeter.enabled) {
      const p = Math.max(0.001, this.controller.sm.holdProgress)
      const len = CONFIG.holdMeterLength
      const t = this.holdMeterFill.getTransform()
      const s = t.getLocalScale()
      t.setLocalScale(new vec3(s.x, s.y, len * p))
      const pos = t.getLocalPosition()
      t.setLocalPosition(new vec3(pos.x, pos.y, len / 2 - (len * p) / 2))
    }
  }

  /** On glasses you can tag your own furniture instead of the virtual stand-in. */
  private realTagHint(tagged: TagId[]): string {
    const next = TAG_IDS.filter((id) => tagged.indexOf(id) < 0)[0]
    return onDevice() && next ? "\nOr point at your own " + TAG_TEXT[next].title.toLowerCase() + " and pinch." : ""
  }

  /** In front of you and a little low, facing you: within easy reach without moving. */
  private placeCoverRing(head: Transform): void {
    const fwd = head.back
    const flat = new vec3(fwd.x, 0, fwd.z).normalize()
    const pos = head
      .getWorldPosition()
      .add(flat.uniformScale(CONFIG.coverRingDistance))
      .add(new vec3(0, -CONFIG.coverRingBelowEye, 0))
    const t = this.coverRing.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(quat.lookAt(flat.uniformScale(-1), vec3.up()))
  }

  private snapDropCue(): void {
    this.followDropCue(1)
  }

  /** Keep the DROP cue in the centre of view, 1 m away, gently following the head. */
  private followDropCue(k: number): void {
    const head = this.camera.getTransform()
    const target = head.getWorldPosition().add(head.back.uniformScale(CONFIG.dropCueDistance))
    const t = this.dropCue.getTransform()
    t.setWorldPosition(vec3.lerp(t.getWorldPosition(), target, k))
    t.setWorldRotation(quat.slerp(t.getWorldRotation(), head.getWorldRotation(), k))
  }
}
