import {Button} from "UIKit.lspkg/Scripts/Components/Button/Button"
import {addContentToElement} from "UIKit.lspkg/Scripts/Components/Content/ElementContentFactory"
import {createChildSceneObjectWithParentLayer} from "UIKit.lspkg/Scripts/Utility/SceneUtilities"
import {RoundedRectangle} from "UIKit.lspkg/Scripts/Visuals/RoundedRectangle/RoundedRectangle"
import {CONFIG} from "./Config"

const CARD_RENDER_ORDER = 100

/**
 * A see-through card: bright outline, no fill (black is transparent on Specs), light text,
 * and an optional UIKit button. Toggle visibility with show()/hide(); the root stays enabled.
 */
@component
export class Card extends BaseScriptComponent {
  @input
  @hint("Child host toggled on/off; holds backing, text and button")
  content: SceneObject
  @input label: Text
  @input width: number
  @input height: number
  @input
  @hint("Leave empty for no button")
  buttonLabel: string
  @input
  @hint("Scene name of the button object (LEAF finds it by this name)")
  buttonName: string

  private listeners: (() => void)[] = []
  private buttonObj: SceneObject | null = null

  onAwake(): void {
    const backing = createChildSceneObjectWithParentLayer("Backing", this.content)
    const rect = backing.createComponent(RoundedRectangle.getTypeName()) as RoundedRectangle
    rect.size = new vec2(this.width, this.height)
    rect.cornerRadius = 2
    rect.backgroundColor = new vec4(0, 0, 0, 0)
    rect.border = true
    rect.borderSize = 0.4
    rect.borderColor = new vec4(0.55, 0.92, 1, 1)
    rect.initialize()

    const textTop = this.height / 2 - 2
    const textBottom = this.buttonLabel ? -this.height / 2 + 7 : -this.height / 2 + 2
    this.label.layoutRect = Rect.create(-this.width / 2 + 2, this.width / 2 - 2, textBottom, textTop)
    this.label.getSceneObject().getTransform().setLocalPosition(new vec3(0, 0, 0.1))

    if (this.buttonLabel) {
      const obj = createChildSceneObjectWithParentLayer(this.buttonName || "CardButton", this.content)
      this.buttonObj = obj
      obj.getTransform().setLocalPosition(new vec3(0, -this.height / 2 + 4, 0.2))
      const button = obj.createComponent(Button.getTypeName()) as Button
      button.setVariant({theme: "System3", shape: "Capsule", style: "Primary"})
      button.size = new vec3(16, 5, 1)
      button.initialize()
      addContentToElement(obj, {text: this.buttonLabel})
      button.onTriggerUp.add(() => this.listeners.forEach((fn) => fn()))
    }
  }

  onButton(fn: () => void): void {
    this.listeners.push(fn)
  }

  setText(text: string): void {
    this.label.text = text
  }

  setButtonVisible(visible: boolean): void {
    if (this.buttonObj) this.buttonObj.enabled = visible
  }

  /** Show where the card already is (e.g. a label on a room object), turned to face the viewer. */
  showAt(viewer: vec3): void {
    const t = this.getSceneObject().getTransform()
    const d = viewer.sub(t.getWorldPosition())
    const flat = new vec3(d.x, 0, d.z).normalize()
    t.setWorldRotation(quat.lookAt(flat, vec3.up()))
    this.content.enabled = true
    this.drawOnTop(this.content)
  }

  /** Place 1 m ahead of the head, a little below eye level, facing the user. */
  show(head: Transform): void {
    const eye = head.getWorldPosition()
    const fwd = head.back // the camera looks down its -Z ("back")
    const flat = new vec3(fwd.x, 0, fwd.z).normalize()
    const pos = eye.add(flat.uniformScale(CONFIG.cardDistance)).add(new vec3(0, -CONFIG.cardBelowEye, 0))
    const t = this.getSceneObject().getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(quat.lookAt(flat.uniformScale(-1), vec3.up()))
    this.content.enabled = true
    this.drawOnTop(this.content)
  }

  /** Cards are HUD-like: draw over the room so a table leg can never hide them (e.g. under the table). */
  private drawOnTop(obj: SceneObject): void {
    for (const v of obj.getComponents("Component.RenderMeshVisual") as RenderMeshVisual[]) {
      if (v.mainMaterial) v.mainPass.depthTest = false
      v.setRenderOrder(CARD_RENDER_ORDER)
    }
    for (const txt of obj.getComponents("Component.Text") as Text[]) {
      txt.depthTest = false
      txt.setRenderOrder(CARD_RENDER_ORDER + 1)
    }
    for (let i = 0; i < obj.getChildrenCount(); i++) this.drawOnTop(obj.getChild(i))
  }

  hide(): void {
    this.content.enabled = false
  }

  get isShown(): boolean {
    return this.content.enabled
  }
}
