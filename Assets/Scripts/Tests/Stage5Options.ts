import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {TAG_IDS} from "../Drill/DrillStateMachine"
import {advance, controller, isShown, pinch, STANDING} from "./DrillTestKit"

/**
 * Start-card options. "I can't drop": no drop or crawl, the quake goes straight to a cover ring in front
 * of you; holding it to the end succeeds. Low intensity: no dust, flavour props stay put, danger props still fall.
 */
@component
export class Stage5Options extends Scenario {
  async run(): Promise<void> {
    await sleep(1500) // UIKit buttons build on start
    const ctl = controller()
    ctl.manualTime = true
    ctl.simulatedHead = STANDING
    ctl.reset()
    ctl.sm.tagged = TAG_IDS.slice()
    await nextFrame()

    expect(ctl.sm.cantDrop).toBe(false)
    await pinch("CantDropToggle")
    expect(ctl.sm.cantDrop).toBe(true)
    await pinch("LowIntensityToggle")
    expect(ctl.sm.lowIntensity).toBe(true)
    const demo = ctl.sm.demoMode
    await pinch("DemoToggle")
    expect(ctl.sm.demoMode).toBe(!demo)
    if (!ctl.sm.demoMode) await pinch("DemoToggle")
    expect(ctl.sm.demoMode).toBe(true)

    const flavour = findSceneObjectByName("ShelfBook4").getTransform() // flavour fall at 3.0 s
    const danger = findSceneObjectByName("ShelfBook1").getTransform() // start-spot fall at 7.6 s
    const flavourRest = flavour.getWorldPosition()
    const dangerRest = danger.getWorldPosition()

    await pinch("StartButton")
    await pinch("ArmButton")
    await advance(ctl, CONFIG.demoArmedDelay + 0.05)
    expect(ctl.sm.state).toBe("Covered") // no DROP step
    expect(isShown("DropCue")).toBe(false)
    expect(isShown("HoldRing")).toBe(false)
    expect(isShown("CoverRing")).toBe(true)
    expect(isShown("DustRoot")).toBe(false) // low intensity: no dust

    await pinch("CoverRing") // real Interactable: starts the hold, then releases (still within the grace period)
    expect(ctl.sm.state).toBe("Holding")
    ctl.pinchStart("ring") // keep holding
    await advance(ctl, 9 - ctl.sm.quakeTime)
    expect(flavour.getWorldPosition().distance(flavourRest)).toBeLessThan(0.01) // left out in low intensity
    expect(danger.getWorldPosition().distance(dangerRest)).toBeGreaterThan(10) // still lands on the start spot

    await advance(ctl, CONFIG.quakeDuration)
    expect(ctl.sm.state).toBe("Success")
    expect(isShown("CoverRing")).toBe(false)
  }
}
