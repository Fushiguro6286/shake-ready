import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {TagId} from "../Drill/DrillStateMachine"
import {TAG_TEXT} from "../Drill/TagMarker"
import {advance, controller, DROPPED_IN_OPEN, isShown, pinch, STANDING, textOf, UNDER_TABLE} from "./DrillTestKit"

const OBJECTS: [TagId, string][] = [
  ["table", "Table"],
  ["shelf", "Shelf"],
  ["window", "Window"],
  ["sofa", "Sofa"],
]

/** Prepare: pinch the four markers to tag them, then Arm appears. Fix: after a successful drill, advice labels show. */
@component
export class Stage3TagAndFix extends Scenario {
  async run(): Promise<void> {
    await sleep(1500) // cards build their UIKit buttons on start
    const ctl = controller()
    ctl.manualTime = true
    ctl.simulatedHead = STANDING
    ctl.reset()
    ctl.sm.tagged = []
    ctl.sm.demoMode = true
    await nextFrame()
    for (const [, name] of OBJECTS) expect(isShown("LabelContent_" + name)).toBe(false) // no labels on the start card

    await pinch("StartButton")
    expect(ctl.sm.state).toBe("Prepare")
    expect(isShown("PrepareContent")).toBe(true)
    expect(isShown("ArmButton")).toBe(false) // Arm only appears once everything is tagged

    for (const [id, name] of OBJECTS) {
      expect(isShown("Marker_" + name)).toBe(true)
      print("[Stage3] tagging " + name)
      await pinch("Marker_" + name)
      expect(isShown("Marker_" + name)).toBe(false)
      expect(isShown("LabelContent_" + name)).toBe(true)
      expect(textOf("LabelText_" + name)).toBe(TAG_TEXT[id].title)
    }
    expect(ctl.sm.allTagged).toBe(true)
    expect(isShown("ArmButton")).toBe(true)

    await pinch("ArmButton")
    expect(ctl.sm.state).toBe("Armed")
    for (const [, name] of OBJECTS) expect(isShown("LabelContent_" + name)).toBe(false) // one cue at a time in the drill

    // A clean successful drill.
    await advance(ctl, CONFIG.demoArmedDelay + 0.05)
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    ctl.pinchStart("ring")
    await advance(ctl, CONFIG.quakeDuration)
    expect(ctl.sm.state).toBe("Success")
    for (const [, name] of OBJECTS) expect(isShown("LabelContent_" + name)).toBe(false)

    await pinch("FixButton")
    expect(ctl.sm.state).toBe("Debrief")
    expect(isShown("DebriefContent")).toBe(true)
    for (const [id, name] of OBJECTS) {
      expect(isShown("LabelContent_" + name)).toBe(true)
      expect(textOf("LabelText_" + name)).toBe(TAG_TEXT[id].advice)
    }

    await pinch("DoneButton")
    expect(ctl.sm.state).toBe("Idle")
    for (const [, name] of OBJECTS) expect(isShown("LabelContent_" + name)).toBe(false)
  }
}
