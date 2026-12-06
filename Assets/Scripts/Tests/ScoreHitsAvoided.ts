import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {CONFIG} from "../Drill/Config"
import {dangerImpacts} from "../Drill/QuakeTimeline"
import {advance, controller, DROPPED_IN_OPEN, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Score card: hits avoided counts the start-spot, doorway and exit-path impacts that landed while you were covered. */
@component
export class ScoreHitsAvoided extends Scenario {
  async run(): Promise<void> {
    const table = controller().tableXZ
    const expected = dangerImpacts(table.x, table.z).length // all of them: we take cover in ~1 s
    expect(expected).toBeGreaterThan(2)

    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 0.5)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 0.5)
    ctl.pinchStart("ring")
    await advance(ctl, CONFIG.quakeDuration)

    expect(ctl.sm.state).toBe("Success")
    expect(ctl.sm.hitsAvoided).toBe(expected)
    expect(textOf("ScoreText").includes("Hits avoided: " + expected)).toBe(true)
  }
}
