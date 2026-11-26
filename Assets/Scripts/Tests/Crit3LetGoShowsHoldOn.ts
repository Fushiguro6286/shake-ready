import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Criterion 3b: letting go of the real ring early shows "Hold on until the shaking stops." */
@component
export class Crit3LetGoShowsHoldOn extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    expect(ctl.sm.state).toBe("Covered")

    await pinch("HoldRing") // real Interactable: pinch starts on the ring, then releases
    expect(ctl.sm.state).toBe("Holding") // release still inside the grace period
    await advance(ctl, CONFIG.letGoGrace - 0.2)
    expect(ctl.sm.state).toBe("Holding")

    await advance(ctl, 0.3)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("let_go")
    expect(isShown("FailContent")).toBe(true)
    expect(textOf("FailText").includes("Hold on until the shaking stops.")).toBe(true)
  }
}
