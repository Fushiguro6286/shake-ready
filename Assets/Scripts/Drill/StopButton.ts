import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {drawOnTop, makeButton} from "./Card"
import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"

/**
 * Always-available Stop: lower left of the view, gently following the gaze, from the moment the drill
 * flow starts. Pressing it returns the drill to Idle (the views then silence audio and reset props).
 */
@component
export class StopButton extends BaseScriptComponent {
  @input controller: DrillController
  @input camera: SceneObject

  private button: SceneObject

  onAwake(): void {
    this.button = createChildSceneObjectWithParentLayer("StopButton", this.sceneObject)
    makeButton(this.button, "Stop", 14).onTriggerUp.add(() => this.controller.reset())
    drawOnTop(this.button)
    this.createEvent("OnStartEvent").bind(() => {
      this.controller.sm.onChange(() => this.render())
      this.render()
    })
    this.createEvent("UpdateEvent").bind(() => this.follow(Math.min(1, getDeltaTime() * CONFIG.followSpeed)))
  }

  private render(): void {
    const show = this.controller.sm.state !== "Idle"
    if (show && !this.button.enabled) this.follow(1) // appear in place, don't fly in
    this.button.enabled = show
  }

  private follow(k: number): void {
    const head = this.camera.getTransform()
    const target = head
      .getWorldPosition()
      .add(head.back.uniformScale(CONFIG.stopDistance))
      .add(head.right.uniformScale(-CONFIG.stopLeft))
      .add(head.up.uniformScale(-CONFIG.stopBelow))
    const t = this.button.getTransform()
    t.setWorldPosition(vec3.lerp(t.getWorldPosition(), target, k))
    t.setWorldRotation(quat.slerp(t.getWorldRotation(), head.getWorldRotation(), k))
  }
}
