import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {TAG_TEXT} from "../Drill/TagMarker"
import {advance, DOORWAY, DROPPED_IN_OPEN, ghosts, isShown, pinch, startDrill, textOf, UNDER_TABLE} from "./DrillTestKit"

const DOORWAY_GHOST = 0
const EXIT_GHOST = 1

/**
 * Criterion 5: after a successful drill, labels appear on the tagged shelf, window and table,
 * and "Show me why" plays the ghost replay: the identical quake, hits marked on the ghosts, no grading.
 */
@component
export class Crit5LabelsAndReplay extends Scenario {
  async run(): Promise<void> {
    const ctl = await startDrill()
    ctl.simulatedHead = DROPPED_IN_OPEN
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    ctl.pinchStart("ring")
    await advance(ctl, 8 - ctl.sm.quakeTime)
    const book = findSceneObjectByName("ShelfBook1").getTransform()
    const livePos = book.getWorldPosition() // mid-fall at t = 8 s in the live drill
    await advance(ctl, CONFIG.quakeDuration)
    expect(ctl.sm.state).toBe("Success")

    await pinch("FixButton")
    expect(ctl.sm.state).toBe("Debrief")
    expect(textOf("LabelText_Shelf")).toBe(TAG_TEXT.shelf.advice)
    expect(textOf("LabelText_Window")).toBe(TAG_TEXT.window.advice)
    expect(textOf("LabelText_Table")).toBe(TAG_TEXT.table.advice)

    await pinch("DebriefWhyButton")
    expect(ctl.sm.state).toBe("Replay")
    expect(isShown("Ghost_Doorway")).toBe(true)
    expect(isShown("Ghost_ExitPath")).toBe(true)
    expect(isShown("LabelContent_Shelf")).toBe(false) // one thing at a time
    expect(isShown("ReplayContent")).toBe(true)

    ctl.simulatedHead = DOORWAY // standing in the doorway does not fail a replay: no grading
    await advance(ctl, 6.5) // DoorBook1 lands in the doorway at 6.3 s
    expect(ctl.sm.state).toBe("Replay")
    expect(ghosts().hits[DOORWAY_GHOST]).toBe(1)
    expect(ghosts().flash(DOORWAY_GHOST)).toBeGreaterThan(0) // the red flash is showing
    expect(ghosts().hits[EXIT_GHOST]).toBe(0)

    await advance(ctl, 8 - ctl.sm.quakeTime)
    expect(book.getWorldPosition().distance(livePos)).toBeLessThan(0.01) // the identical quake

    await advance(ctl, 3.5) // DoorBook2 lands on the exit path at 11 s
    expect(ghosts().hits[EXIT_GHOST]).toBe(1)
    expect(isShown("AgainButton")).toBe(false) // wrap-up buttons wait for the end

    await advance(ctl, CONFIG.quakeDuration)
    expect(ctl.sm.replayDone).toBe(true)
    expect(textOf("ReplayText")).toBe("Practise this twice a year.")
    expect(isShown("AgainButton")).toBe(true)

    await pinch("WrapDoneButton")
    expect(ctl.sm.state).toBe("Idle")
    expect(isShown("Ghost_Doorway")).toBe(false)
  }
}
