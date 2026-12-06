import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {advance, DOORWAY, isShown, quakeAudio, startDrill, textOf} from "./DrillTestKit"

/** Criterion 4a: walking into the doorway during the shaking ends the drill with the doorway card. */
@component
export class Crit4DoorwayCard extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    await advance(ctl, 1)
    expect(ctl.sm.state).toBe("Shaking")

    ctl.simulatedHead = DOORWAY
    await advance(ctl, 0.1)
    expect(ctl.sm.state).toBe("Fail")
    expect(ctl.sm.failReason).toBe("doorway")
    expect(isShown("FailContent")).toBe(true)
    expect(textOf("FailText")).toBe("Doorways don't protect you from falling objects.")

    // Failing ends the quake: the clock stops and the rumble goes quiet.
    const t = ctl.sm.quakeTime
    await advance(ctl, 2)
    expect(ctl.sm.quakeTime).toBe(t)
    expect(quakeAudio().rumbling).toBe(false)
    expect(isShown("DropCue")).toBe(false)
  }
}
