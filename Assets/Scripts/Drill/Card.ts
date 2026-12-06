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
  @input
  @hint("Optional second button, shown to the right of the first")
  button2Label: string
  @input button2Name: string

  private listeners: (() => void)[] = []
  private listeners2: (() => void)[] = []
  private buttons: SceneObject[] = []
  private options = 0
  private grow = 1 // 0 -> 1 while the card eases in after appearing
  private baseScale: vec3

  onAwake(): void {
    this.baseScale = this.content.getTransform().getLocalScale()
    this.createEvent("UpdateEvent").bind(() => this.easeIn())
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

    const two = !!this.button2Label
    if (this.buttonLabel) this.addButton(this.buttonName || "CardButton", this.buttonLabel, two ? -9 : 0, this.listeners)
    if (two) this.addButton(this.button2Name || "CardButton2", this.button2Label, 9, this.listeners2)
  }

  private addButton(name: string, label: string, x: number, listeners: (() => void)[]): void {
    const obj = createChildSceneObjectWithParentLayer(name, this.content)
    this.buttons.push(obj)
    obj.getTransform().setLocalPosition(new vec3(x, -this.height / 2 + 4, 0.2))
    makeButton(obj, label, 16).onTriggerUp.add(() => listeners.forEach((fn) => fn()))
  }

  /** A wide option button stacked above the main button; its label is re-read after each press. */
  addOption(name: string, label: () => string, onPress: () => void): void {
    const y = -this.height / 2 + 10 + this.options++ * 5.5
    const obj = createChildSceneObjectWithParentLayer(name, this.content)
    obj.getTransform().setLocalPosition(new vec3(0, y, 0.2))
    const button = makeButton(obj, "", 30)
    const text = addContentToElement(obj, {text: label()})
    button.onTriggerUp.add(() => {
      onPress()
      text.text = label()
    })
    const r = this.label.layoutRect
    this.label.layoutRect = Rect.create(r.left, r.right, y + 3, r.top) // text sits above the options
  }

  onButton(fn: () => void): void {
    this.listeners.push(fn)
  }

  onButton2(fn: () => void): void {
    this.listeners2.push(fn)
  }

  setText(text: string): void {
    this.label.text = text
  }

  setButtonVisible(visible: boolean): void {
    for (const b of this.buttons) b.enabled = visible
  }

  /** Show where the card already is (e.g. a label on a room object), turned to face the viewer. */
  showAt(viewer: vec3): void {
    const t = this.getSceneObject().getTransform()
    const d = viewer.sub(t.getWorldPosition())
    const flat = new vec3(d.x, 0, d.z).normalize()
    t.setWorldRotation(quat.lookAt(flat, vec3.up()))
    this.appear()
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
    this.appear()
    this.drawOnTop(this.content)
  }

  /** Enable the content; a card that was hidden grows in gently instead of popping. */
  private appear(): void {
    if (!this.content.enabled) this.grow = 0
    this.content.enabled = true
  }

  private easeIn(): void {
    if (this.grow >= 1) return
    this.grow = Math.min(1, this.grow + getDeltaTime() / CONFIG.cardAppearTime)
    const e = 1 - Math.pow(1 - this.grow, 3) // ease-out cubic
    this.content.getTransform().setLocalScale(this.baseScale.uniformScale(0.9 + 0.1 * e))
  }

  private drawOnTop(obj: SceneObject): void {
    drawOnTop(obj)
  }

  hide(): void {
    this.content.enabled = false
  }

  get isShown(): boolean {
    return this.content.enabled
  }
}

/** A UIKit capsule button on obj, w cm wide. */
export function makeButton(obj: SceneObject, label: string, w: number): Button {
  const button = obj.createComponent(Button.getTypeName()) as Button
  button.setVariant({theme: "System3", shape: "Capsule", style: "Primary"})
  button.size = new vec3(w, 5, 1)
  button.initialize()
  if (label) addContentToElement(obj, {text: label})
  return button
}

/** HUD-like UI draws over the room so a table leg can never hide it (e.g. under the table). */
export function drawOnTop(obj: SceneObject): void {
  for (const v of obj.getComponents("Component.RenderMeshVisual") as RenderMeshVisual[]) {
    if (v.mainMaterial) v.mainPass.depthTest = false
    v.setRenderOrder(CARD_RENDER_ORDER)
  }
  for (const txt of obj.getComponents("Component.Text") as Text[]) {
    txt.depthTest = false
    txt.setRenderOrder(CARD_RENDER_ORDER + 1)
  }
  for (let i = 0; i < obj.getChildrenCount(); i++) drawOnTop(obj.getChild(i))
}
