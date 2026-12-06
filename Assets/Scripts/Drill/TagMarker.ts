import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {Card} from "./Card"
import {DrillController} from "./DrillController"
import {DrillState, TagId} from "./DrillStateMachine"

/** Each tag's label: a short name while tagging (Prepare), official advice afterwards (Fix). */
export const TAG_TEXT: Record<TagId, {title: string; advice: string}> = {
  table: {title: "Sturdy table", advice: "Good cover. Keep the space under it clear."},
  shelf: {title: "Tall shelf", advice: "This fell where you were standing. Anchor it to the wall."},
  window: {title: "Window", advice: "Stay away from glass."},
  // Earthquake Country Alliance / Great ShakeOut, Step 1 "Secure your space".
  sofa: {title: "Sofa", advice: "Keep heavy things like pictures and mirrors away from where you sit or sleep."},
}

/**
 * A room object to tag. In Prepare a glowing marker waits for a pinch, then a name label appears;
 * in Debrief the label shows what to fix. Hazard labels are hidden in every other state. Decides nothing.
 */
@component
export class TagMarker extends BaseScriptComponent {
  @input controller: DrillController
  @input camera: SceneObject
  @input
  @hint("table, shelf, window or sofa")
  tagId: string
  @input
  @hint("Pinch target, hidden once tagged")
  marker: SceneObject
  @input label: Card
  @input
  @hint("Pinch target radius in cm")
  radius: number

  onAwake(): void {
    const collider = this.marker.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createSphereShape()
    shape.radius = this.radius
    collider.shape = shape
    const interactable = this.marker.createComponent(Interactable.getTypeName()) as Interactable
    // On release, like a button: tagging hides the marker, and hiding it mid-pinch would swallow the release.
    interactable.onTriggerEnd.add(() => this.controller.tag(this.id))
    this.createEvent("OnStartEvent").bind(() => {
      this.controller.sm.onChange((s) => this.render(s))
      this.render(this.controller.sm.state)
    })
  }

  get id(): TagId {
    return this.tagId as TagId
  }

  /** Real glasses: move the label to the user's own furniture (a world position). */
  pinLabel(at: vec3): void {
    this.label.getSceneObject().getTransform().setWorldPosition(at)
  }

  private render(s: DrillState): void {
    const tagged = this.controller.sm.tagged.indexOf(this.id) >= 0
    this.marker.enabled = s === "Prepare" && !tagged
    const text = !tagged ? "" : s === "Prepare" ? TAG_TEXT[this.id].title : s === "Debrief" ? TAG_TEXT[this.id].advice : ""
    if (!text) return this.label.hide()
    this.label.setText(text)
    this.label.showAt(this.camera.getTransform().getWorldPosition())
  }
}
