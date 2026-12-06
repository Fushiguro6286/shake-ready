import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {advance, DROPPED_IN_OPEN, startDrill, textOf} from "./DrillTestKit"

/** Extra: standing (or crouching) in the doorway fails the drill, even after dropping first. */
@component
export class ExtraDoorwayAfterDrop extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 0.2)
    expect(ctl.sm.state).toBe("Dropped")

    ctl.simulatedHead = {x: 150, y: 70, z: 240} // crouched inside the door frame
    await advance(ctl, 0.1)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("doorway")
    expect(textOf("FailText").includes("Doorways")).toBe(true)
  }
}
