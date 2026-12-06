import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {DrillState} from "./DrillStateMachine"
import {intensity} from "./QuakeTimeline"

const SHAKING: DrillState[] = ["Shaking", "Dropped", "Covered", "Holding", "Replay"]

/**
 * Sells the shake without moving the camera: a slow soft pulse at the edge of the view and dust
 * drifting down. Both are pure functions of quake time (deterministic for recording). Reacts only.
 */
@component
export class QuakeFx extends BaseScriptComponent {
  @input controller: DrillController
  @input
  @hint("Head-locked frame around the view; its bars share one additive material")
  edgePulse: SceneObject
  @input edgeMaterial: Material
  @input
  @hint("Parent for the dust motes, a child of the Room")
  dustRoot: SceneObject
  @input dustMesh: RenderMesh
  @input dustMaterial: Material

  private motes: SceneObject[] = []
  private edgeColor = new vec3(1, 0.78, 0.5) // soft amber

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.buildDust())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private buildDust(): void {
    for (let i = 0; i < CONFIG.dustCount; i++) {
      const mote = global.scene.createSceneObject("Dust" + i)
      mote.setParent(this.dustRoot)
      const v = mote.createComponent("Component.RenderMeshVisual") as RenderMeshVisual
      v.mesh = this.dustMesh
      v.mainMaterial = this.dustMaterial
      const s = 1 + rand(i, 5) * 1.2
      mote.getTransform().setLocalScale(new vec3(s, s, s))
      this.motes.push(mote)
    }
    this.dustRoot.enabled = false
  }

  private onUpdate(): void {
    const sm = this.controller.sm
    const live = SHAKING.indexOf(sm.state) >= 0
    const k = live ? intensity(sm.quakeTime) : 0
    const low = sm.lowIntensity
    this.edgePulse.enabled = k > 0
    this.dustRoot.enabled = k > 0 && !low
    if (k <= 0) return
    const t = sm.quakeTime

    // Edge pulse: a slow cosine, never faster than once a second, no hard on/off.
    const wave = 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / CONFIG.edgePulsePeriod)
    const a = CONFIG.edgePulseMaxAlpha * k * wave * (low ? CONFIG.lowPulse : 1)
    this.edgeMaterial.mainPass.baseColor = new vec4(this.edgeColor.x * a, this.edgeColor.y * a, this.edgeColor.z * a, 1)

    if (low) return
    // Dust: each mote loops from the ceiling to the floor on its own seeded lane.
    const visible = Math.round(this.motes.length * k)
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i]
      m.enabled = i < visible
      if (!m.enabled) continue
      const speed = 18 + rand(i, 1) * 14
      const y = 240 - ((t * speed + rand(i, 2) * 240) % 240)
      const x = -140 + rand(i, 3) * 280 + 6 * Math.sin(t * 0.7 + i)
      const z = -170 + rand(i, 4) * 300
      m.getTransform().setLocalPosition(new vec3(x, y, z))
    }
  }
}

/** Deterministic 0..1 per (mote, channel). */
function rand(i: number, channel: number): number {
  const x = Math.sin(i * 127.1 + channel * 311.7) * 43758.5453
  return x - Math.floor(x)
}
