// Stage 0 spike: logs the preview camera's height above the floor (via World Query hit test).
// shortcut: debug-only probe, remove once FLOOR_Y is baked into the Stage 1 config.
const WorldQuery = require("LensStudio:WorldQueryModule") as WorldQueryModule

@component
export class CameraHeightProbe extends BaseScriptComponent {
  private session: HitTestSession
  private logsLeft = 6

  onAwake(): void {
    this.session = WorldQuery.createHitTestSession()
    this.session.start()
    const tick = this.createEvent("DelayedCallbackEvent")
    tick.bind(() => {
      this.probe()
      if (--this.logsLeft > 0) tick.reset(0.5)
    })
    tick.reset(0.5)
  }

  private probe(): void {
    const t = this.sceneObject.getTransform()
    const cam = t.getWorldPosition()
    // Straight down is outside the depth view, so aim 20 deg below horizontal along the camera's heading.
    const fwd = t.back // camera looks down -Z, i.e. its "back" vector
    const flat = new vec3(fwd.x, 0, fwd.z).normalize()
    const dir = flat.add(new vec3(0, -Math.tan(20 * Math.PI / 180), 0)).normalize()
    this.session.hitTest(cam, cam.add(dir.uniformScale(1000)), (hit) => {
      if (!hit) {
        print("[HeightProbe] camY=" + cam.y.toFixed(1) + " no floor hit")
        return
      }
      print("[HeightProbe] camY=" + cam.y.toFixed(1) + " floorY=" + hit.position.y.toFixed(1) +
        " height=" + (cam.y - hit.position.y).toFixed(1) + "cm normalY=" + hit.normal.y.toFixed(2))
    })
  }
}
