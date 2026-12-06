import {Scenario} from "Leaf.lspkg/Scenarios/scenario/Scenario"
import {expect} from "Leaf.lspkg/Utils/common/Expect"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {RealRoom} from "../Drill/RealRoom"
import {advance, controller, DROPPED_IN_OPEN, isShown, pinch, STANDING, UNDER_TABLE} from "./DrillTestKit"

/**
 * Real-glasses room setup, driven directly (World Query hits only exist on device):
 * Start waits for the floor; the room is placed on the found floor under the user, facing their way;
 * head height and the quake follow the moved room; pinching real furniture tags it and pins its label.
 */
@component
export class DeviceRealRoom extends Scenario {
  async run(): Promise<void> {
    await sleep(1500) // cards build their UIKit buttons on start
    const ctl = controller()
    ctl.manualTime = true
    ctl.reset()
    const rr = findSceneObjectByName("DrillSystem").getComponent(RealRoom.getTypeName()) as RealRoom

    rr.setFloorFound(false) // what the glasses start with
    expect(isShown("StartButton")).toBe(false)

    // A 170 cm user who has walked off and turned to face +X; the real floor is at y = -140.
    const eye = new vec3(500, 30, -200)
    rr.placeRoom(-140, eye, new vec3(1, -0.4, 0))
    expect(isShown("StartButton")).toBe(true)
    const head = ctl.toRoom(eye)
    expect(Math.abs(head.y - 170)).toBeLessThan(0.01) // height above the real floor
    expect(Math.abs(head.x) + Math.abs(head.z)).toBeLessThan(0.01) // standing on the start spot
    const table = findSceneObjectByName("Table").getTransform().getWorldPosition()
    expect(Math.abs(table.x - 600)).toBeLessThan(1) // the table is 1 m ahead, the way the user faces
    expect(Math.abs(table.z + 200)).toBeLessThan(1)

    ctl.start()
    await nextFrame()
    const spot = new vec3(620, -65, -190) // the user's own table
    rr.tagReal(spot)
    expect(ctl.sm.tagged.indexOf("table") >= 0).toBe(true)
    const label = findSceneObjectByName("Label_Table").getTransform().getWorldPosition()
    expect(label.distance(spot.add(new vec3(0, CONFIG.realLabelLift, 0)))).toBeLessThan(0.01)
    expect(isShown("LabelContent_Table")).toBe(true)
    rr.tagReal(spot)
    rr.tagReal(spot)
    rr.tagReal(spot)
    expect(ctl.sm.allTagged).toBe(true)

    // The quake plays in the moved room: ShelfBook1 lands on the start spot, now under the user.
    ctl.simulatedHead = STANDING
    ctl.sm.demoMode = true
    await nextFrame()
    await pinch("ArmButton")
    await advance(ctl, CONFIG.demoArmedDelay + 0.05)
    ctl.simulatedHead = DROPPED_IN_OPEN // room space, so the same as in the unmoved room
    await advance(ctl, 1)
    ctl.simulatedHead = UNDER_TABLE
    await advance(ctl, 1)
    ctl.pinchStart("ring")
    await advance(ctl, 9 - ctl.sm.quakeTime)
    expect(ctl.sm.state).toBe("Holding")
    const book = findSceneObjectByName("ShelfBook1").getTransform().getWorldPosition()
    const landing = findSceneObjectByName("Room").getTransform().getWorldTransform().multiplyPoint(new vec3(5, 2, 8))
    expect(book.distance(landing)).toBeLessThan(0.5)
  }
}
