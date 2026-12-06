import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {DrillController} from "../Drill/DrillController"
import {DrillState, TAG_IDS} from "../Drill/DrillStateMachine"
import {advance, controller, DROPPED_IN_OPEN, isShown, pinch, quakeAudio, STANDING, UNDER_TABLE} from "./DrillTestKit"

const STATES: DrillState[] = [
  "Prepare", "Armed", "Shaking", "Dropped", "Covered", "Holding", "Success", "Fail", "Debrief", "Replay",
]

/** Drive the drill (through the state machine) into `target`, with props mid-quake where possible. */
async function reach(ctl: DrillController, target: DrillState): Promise<void> {
  ctl.simulatedHead = STANDING
  ctl.reset()
  ctl.sm.tagged = TAG_IDS.slice()
  ctl.start()
  if (target === "Prepare") return
  ctl.arm()
  if (target === "Armed") return
  await advance(ctl, CONFIG.demoArmedDelay + 0.05)
  if (target === "Shaking") return
  if (target === "Fail" || target === "Replay") {
    await advance(ctl, CONFIG.dropTimeout + 0.1)
    if (target === "Fail") return
    ctl.replay()
    await advance(ctl, 8) // books mid-fall, rumble on
    return
  }
  ctl.simulatedHead = DROPPED_IN_OPEN
  await advance(ctl, 0.1)
  if (target === "Dropped") return
  ctl.simulatedHead = UNDER_TABLE
  await advance(ctl, 0.1)
  if (target === "Covered") return
  ctl.pinchStart("ring")
  await advance(ctl, 8 - ctl.sm.quakeTime)
  if (target === "Holding") return
  await advance(ctl, CONFIG.quakeDuration)
  if (target === "Success") return
  ctl.debrief()
}

/** Stop works from every state: back to Idle, audio silent, props back in place, cues and ghosts hidden. */
@component
export class ExtraStopFromEveryState extends Scenario {
  async run(): Promise<void> {
    await sleep(1500) // UIKit buttons build on start
    const ctl = controller()
    ctl.manualTime = true
    ctl.sm.demoMode = true
    const book = findSceneObjectByName("ShelfBook1").getTransform()
    const rest = book.getWorldPosition()
    expect(isShown("StopButton")).toBe(false) // not before the drill flow starts

    for (const s of STATES) {
      await reach(ctl, s)
      expect(ctl.sm.state).toBe(s)
      await nextFrame()
      expect(isShown("StopButton")).toBe(true)
      print("[Stop] stopping from " + s)
      await pinch("StopButton")
      await nextFrame()
      await nextFrame()
      expect(ctl.sm.state).toBe("Idle")
      expect(quakeAudio().rumbling).toBe(false)
      expect(book.getWorldPosition().distance(rest)).toBeLessThan(0.01)
      expect(isShown("HoldRing")).toBe(false)
      expect(isShown("Ghost_Doorway")).toBe(false)
      expect(isShown("StartContent")).toBe(true)
      expect(isShown("StopButton")).toBe(false)
    }
  }
}
