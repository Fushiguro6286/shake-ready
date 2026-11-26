import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Criterion 2b: not dropping within 5 s shows the "Drop first" card. */
@component
export class Crit2NoDropShowsDropFirst extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    await advance(ctl, CONFIG.dropTimeout - 0.2)
    expect(ctl.sm.state).toBe("Shaking")
    expect(isShown("FailContent")).toBe(false)

    await advance(ctl, 0.3)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("no_drop")
    expect(isShown("FailContent")).toBe(true)
    expect(isShown("TableGlow")).toBe(false)
    expect(textOf("FailText").includes("Drop first")).toBe(true)
  }
}
