import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Extra: letting go part-way through fails the drill; a re-grab inside the 0.5 s grace does not. */
@component
export class ExtraLetGoMidQuake extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    ctl.pinchStart("ring")
    await advance(ctl, 6)
    expect(ctl.sm.state).toBe("Holding")

    // A tracking blip: released and re-grabbed inside the grace period.
    ctl.pinchEnd("ring")
    await advance(ctl, CONFIG.letGoGrace / 2)
    ctl.pinchStart("ring")
    await advance(ctl, 1)
    expect(ctl.sm.state).toBe("Holding")

    // Really letting go, with 10+ s of shaking left.
    ctl.pinchEnd("ring")
    await advance(ctl, CONFIG.letGoGrace + 0.1)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("let_go")
    expect(ctl.sm.quakeTime).toBeLessThan(CONFIG.quakeDuration - 5)
    expect(isShown("FailContent")).toBe(true)
    expect(textOf("FailText")).toBe("Hold on until the shaking stops.")
  }
}
