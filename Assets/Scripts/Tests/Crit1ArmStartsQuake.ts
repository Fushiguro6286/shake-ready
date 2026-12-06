import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {PROP_NAMES} from "../Drill/QuakeTimeline"
import {advance, armDrill, DROPPED_IN_OPEN, isShown, quakeAudio, UNDER_TABLE} from "./DrillTestKit"

type Pose = {pos: vec3; rot: quat}

function poses(): {[name: string]: Pose} {
  const out: {[name: string]: Pose} = {}
  for (const name of PROP_NAMES) {
    const t = findSceneObjectByName(name).getTransform()
    out[name] = {pos: t.getWorldPosition(), rot: t.getWorldRotation()}
  }
  return out
}

/** Criterion 1: pinching "Arm drill" in demo mode starts the quake within 5 s, with the rumble and 5+ moving props. */
@component
export class Crit1ArmStartsQuake extends Scenario {
  async run(): Promise<void> {
    const ctl = await armDrill()
    expect(ctl.sm.state).toBe("Armed")
    expect(isShown("ArmedContent")).toBe(true)

    await advance(ctl, CONFIG.demoArmedDelay - 0.1)
    expect(ctl.sm.state).toBe("Armed") // nothing shakes before the delay
    await advance(ctl, 0.15)
    expect(ctl.sm.state).toBe("Shaking") // started within 5 s of arming
    expect(isShown("DropCue")).toBe(true)
    expect(quakeAudio().rumbling).toBe(true)

    // Take cover so the drill keeps running, then let the timeline play for a while.
    const before = poses()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 0.5)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 8)
    expect(ctl.sm.isActive).toBe(true)
    expect(quakeAudio().rumbling).toBe(true)

    const after = poses()
    let moved = 0
    for (const name of PROP_NAMES) {
      const dPos = after[name].pos.distance(before[name].pos)
      const dRot = Math.abs(after[name].rot.dot(before[name].rot))
      if (dPos > 1 || dRot < 0.9999) moved++
    }
    print("[Crit1] moving props: " + moved + " of " + PROP_NAMES.length)
    expect(moved).toBeGreaterThan(4)
  }
}
