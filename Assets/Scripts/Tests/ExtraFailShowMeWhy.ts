import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {CONFIG} from "../Drill/Config"
import {advance, isShown, pinch, startDrill} from "./DrillTestKit"

/** From a fail card, "Show me why" plays the replay; at the end "Again" goes back to Prepare, ready to arm. */
@component
export class ExtraFailShowMeWhy extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    await advance(ctl, CONFIG.dropTimeout + 0.1) // never drop
    expect(ctl.sm.failReason).toBe("no_drop")

    await pinch("FailWhyButton")
    expect(ctl.sm.state).toBe("Replay")
    expect(isShown("Ghost_Doorway")).toBe(true)
    expect(isShown("FailContent")).toBe(false)

    await advance(ctl, CONFIG.quakeDuration)
    await pinch("AgainButton")
    expect(ctl.sm.state).toBe("Prepare")
    expect(isShown("ArmButton")).toBe(true) // tags are kept
    expect(isShown("Ghost_Doorway")).toBe(false)
  }
}
