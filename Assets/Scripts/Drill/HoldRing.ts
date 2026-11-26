import {Interactable} from "InteractionKit.lspkg/Components/Interaction/Interactable/Interactable"
import {DrillController} from "./DrillController"

/** Pinch target on the table leg. Forwards pinch start/end to the drill; decides nothing itself. */
@component
export class HoldRing extends BaseScriptComponent {
  @input controller: DrillController
  @input
  @hint("Pinch target radius in cm")
  radius: number

  onAwake(): void {
    const collider = this.sceneObject.createComponent("Physics.ColliderComponent") as ColliderComponent
    const shape = Shape.createSphereShape()
    shape.radius = this.radius
    collider.shape = shape

    const interactable = this.sceneObject.createComponent(Interactable.getTypeName()) as Interactable
    interactable.onTriggerStart.add(() => this.controller.pinchStart("ring"))
    const end = () => this.controller.pinchEnd("ring")
    interactable.onTriggerEnd.add(end)
    interactable.onTriggerEndOutside.add(end)
    interactable.onTriggerCanceled.add(end)
  }
}
