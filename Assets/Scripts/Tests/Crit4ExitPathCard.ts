import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {advance, isShown, ON_EXIT_PATH, startDrill, textOf} from "./DrillTestKit"

/** Criterion 4b: heading toward the exit during the shaking ends the drill with the moved_to_exit card. */
@component
export class Crit4ExitPathCard extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    await advance(ctl, 1.5)
    expect(ctl.sm.state).toBe("Shaking")

    ctl.simulatedHead = ON_EXIT_PATH
    await advance(ctl, 0.1)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("moved_to_exit")
    expect(isShown("FailContent")).toBe(true)
    expect(textOf("FailText")).toBe("Moving during shaking is how most people get hurt.")
  }
}
