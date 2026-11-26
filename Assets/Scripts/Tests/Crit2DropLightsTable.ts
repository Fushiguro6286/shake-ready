import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Criterion 2a: bringing the head below 0.8 m within 5 s lights up the table. */
@component
export class Crit2DropLightsTable extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    expect(ctl.sm.state).toBe("Shaking")
    expect(isShown("DropCue")).toBe(true)
    expect(isShown("TableGlow")).toBe(false)

    await advance(ctl, 2) // standing, still inside the 5 s window
    ctl.simulatedHead = DROPPED_IN_OPEN // Q pressed: head now 70 cm above the floor
    await advance(ctl, 0.1)

    expect(ctl.sm.state).toBe("Dropped")
    expect(ctl.sm.dropTime).toBeLessThan(CONFIG.dropTimeout)
    expect(isShown("TableGlow")).toBe(true)
    expect(isShown("DropCue")).toBe(false) // one cue at a time
  }
}
