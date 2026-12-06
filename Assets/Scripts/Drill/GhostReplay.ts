import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {DrillState} from "./DrillStateMachine"
import {QuakePlayer} from "./QuakePlayer"

/**
 * "Show me why": translucent ghosts of you stand in the doorway and on the exit path while the same
 * quake replays. A landing near a ghost marks it with one soft red flash (the thud comes from QuakeAudio).
 * Reacts to the drill; decides nothing.
 */
@component
export class GhostReplay extends BaseScriptComponent {
  @input controller: DrillController
  @input player: QuakePlayer
  @input
  @hint("Ghost roots, standing on the floor where you might wrongly be")
  ghosts: SceneObject[]
  @input
  @hint("Additive, no depth write; cloned per ghost")
  material: Material

  /** Test hook: landings that hit each ghost during the current replay. */
  hits: number[] = []
  private flashAt: number[] = [] // quake time of each ghost's last hit; -1 = none
  private mats: Material[] = []

  onAwake(): void {
    for (const g of this.ghosts) {
      const mat = this.material.clone()
      this.mats.push(mat)
      for (const v of visuals(g)) v.mainMaterial = mat
    }
    this.clearHits()
    this.createEvent("OnStartEvent").bind(() => {
      this.controller.sm.onChange((s) => this.render(s))
      this.player.onImpact((_f, p) => this.onImpact(p))
      this.render(this.controller.sm.state)
    })
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  private render(s: DrillState): void {
    const on = s === "Replay"
    if (on && this.controller.sm.quakeTime === 0) this.clearHits()
    for (const g of this.ghosts) g.enabled = on
  }

  private clearHits(): void {
    this.hits = this.ghosts.map(() => 0)
    this.flashAt = this.ghosts.map(() => -1)
  }

  private onImpact(p: vec3): void {
    const sm = this.controller.sm
    if (sm.state !== "Replay") return
    this.ghosts.forEach((g, i) => {
      const at = g.getTransform().getWorldPosition()
      if (Math.hypot(at.x - p.x, at.z - p.z) < CONFIG.ghostHitRadius) {
        this.hits[i]++
        this.flashAt[i] = sm.quakeTime
      }
    })
  }

  /** 0..1: how red ghost i is right now (one fade per hit). */
  flash(i: number): number {
    if (this.flashAt[i] < 0) return 0
    const u = (this.controller.sm.quakeTime - this.flashAt[i]) / CONFIG.ghostFlashTime
    return u < 0 || u > 1 ? 0 : 1 - u
  }

  private onUpdate(): void {
    if (this.controller.sm.state !== "Replay") return
    const [br, bg, bb] = CONFIG.ghostColor
    const [fr, fg, fb] = CONFIG.ghostFlashColor
    this.mats.forEach((m, i) => {
      const k = this.flash(i)
      m.mainPass.baseColor = new vec4(br + (fr - br) * k, bg + (fg - bg) * k, bb + (fb - bb) * k, 1)
    })
  }
}

function visuals(obj: SceneObject): RenderMeshVisual[] {
  const out = obj.getComponents("Component.RenderMeshVisual") as RenderMeshVisual[]
  for (let i = 0; i < obj.getChildrenCount(); i++) out.push(...visuals(obj.getChild(i)))
  return out
}
