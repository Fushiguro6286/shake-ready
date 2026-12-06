import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"

/**
 * After the DROP cue (state Dropped), if the table is out of view: a small arrow points to it and a
 * soft ping plays from the table's direction. Reacts only.
 */
@component
export class TableFinder extends BaseScriptComponent {
  @input controller: DrillController
  @input camera: Camera
  @input table: SceneObject
  @input
  @hint("Arrow modelled pointing along its local +Z")
  arrow: SceneObject
  @input
  @hint("Spatial source on the table")
  beacon: AudioComponent

  private sincePing = 0

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => {
      this.beacon.spatialAudio.enabled = true
      this.beacon.spatialAudio.positionEffect.enabled = true
      this.beacon.playbackMode = Audio.PlaybackMode.LowLatency
      this.arrow.enabled = false
    })
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  /** Test/inspection hook: is the table's centre inside the camera view? */
  get tableInView(): boolean {
    return this.camera.isSphereVisible(this.tableCentre(), 45)
  }

  private tableCentre(): vec3 {
    return this.table.getTransform().getWorldPosition().add(new vec3(0, 40, 0))
  }

  private onUpdate(): void {
    const show = this.controller.sm.state === "Dropped" && !this.tableInView
    this.arrow.enabled = show
    if (!show) {
      this.sincePing = CONFIG.beaconInterval // ping straight away next time it goes out of view
      return
    }
    const head = this.camera.getTransform()
    const pos = head
      .getWorldPosition()
      .add(head.back.uniformScale(60))
      .add(head.down.uniformScale(12))
    const t = this.arrow.getTransform()
    t.setWorldPosition(pos)
    t.setWorldRotation(quat.lookAt(this.tableCentre().sub(pos).normalize(), vec3.up()))

    this.sincePing += getDeltaTime()
    if (this.sincePing >= CONFIG.beaconInterval) {
      this.sincePing = 0
      this.beacon.volume = CONFIG.beaconVolume * CONFIG.volumeCap
      this.beacon.play(1)
    }
  }
}
