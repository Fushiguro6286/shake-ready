import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Brief extra: dropping but not getting covered within 8 s shows the no_cover card. */
@component
export class ExtraNoCover extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 0.1)
    expect(ctl.sm.state).toBe("Dropped")

    await advance(ctl, CONFIG.coverTimeout - 0.3) // stays low in the open
    expect(ctl.sm.state).toBe("Dropped")
    await advance(ctl, 0.4)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("no_cover")
    expect(textOf("FailText").includes("Get under sturdy cover")).toBe(true)
  }
}
