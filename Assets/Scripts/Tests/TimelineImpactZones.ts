import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {CONFIG} from "../Drill/Config"
import {impacts} from "../Drill/QuakeTimeline"
import {controller} from "./DrillTestKit"

/** The scripted quake hits the start spot (with a shelf book), the doorway, the exit path, and 3+ times on the table. */
@component
export class TimelineImpactZones extends Scenario {
  async run(): Promise<void> {
    const table = controller().tableXZ
    const all = impacts(table.x, table.z)
    const inZone = (z: string) => all.filter((i) => i.zone === z)

    expect(inZone("doorway").length).toBeGreaterThan(0)
    expect(inZone("exit").length).toBeGreaterThan(0)
    expect(inZone("table").length).toBeGreaterThan(2)
    const start = inZone("start")
    expect(start.length).toBeGreaterThan(0)
    expect(start.some((i) => i.prop.indexOf("ShelfBook") === 0)).toBe(true) // "This fell where you were standing"
    for (const i of all) expect(i.time).toBeLessThan(CONFIG.quakeDuration)
  }
}
