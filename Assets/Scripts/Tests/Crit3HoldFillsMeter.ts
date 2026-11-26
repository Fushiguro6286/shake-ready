import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {advance, DROPPED_IN_OPEN, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

/** Criterion 3a: under the table, pinching and holding the leg ring fills the hold meter until success. */
@component
export class Crit3HoldFillsMeter extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    expect(ctl.sm.state).toBe("Covered")
    expect(isShown("HoldRing")).toBe(true)
    expect(isShown("TableGlow")).toBe(false)

    ctl.pinchStart("ring") // pinch starts on the ring and stays down
    expect(ctl.sm.state).toBe("Holding")
    const fill = findSceneObjectByName("MeterFill").getTransform()
    await advance(ctl, 0.1)
    const before = fill.getLocalScale().z
    await advance(ctl, 6)
    expect(ctl.sm.holdProgress).toBeGreaterThan(0.3)
    expect(fill.getLocalScale().z).toBeGreaterThan(before)

    await advance(ctl, CONFIG.quakeDuration) // keep holding until the shaking stops
    expect(ctl.sm.state).toBe("Success")
    expect(ctl.sm.heldWholeTime).toBe(true)
    expect(isShown("ScoreContent")).toBe(true)
    expect(isShown("HoldRing")).toBe(false)
    expect(textOf("ScoreText").includes("Drill complete")).toBe(true)
  }
}
