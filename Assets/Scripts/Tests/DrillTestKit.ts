import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {DrillController} from "../Drill/DrillController"
import {Head} from "../Drill/DrillStateMachine"

// Head positions in room space (y = height above the floor, cm). The table centre is at z = -100.
export const STANDING: Head = {x: 0, y: 150, z: 0} // start spot, Stage 0 baseline height
export const DROPPED_IN_OPEN: Head = {x: 0, y: 70, z: 0} // pressed Q ~80 cm, still at the start spot
export const UNDER_TABLE: Head = {x: 0, y: 50, z: -100} // crawled under, head low

export function controller(): DrillController {
  const obj = findSceneObjectByName("DrillSystem")
  if (!obj) throw new Error("DrillSystem not found")
  return obj.getComponent(DrillController.getTypeName()) as DrillController
}

export function isShown(name: string): boolean {
  const obj = findSceneObjectByName(name)
  if (!obj) throw new Error(name + " not found")
  return obj.enabled
}

export function textOf(name: string): string {
  const obj = findSceneObjectByName(name)
  if (!obj) throw new Error(name + " not found")
  return (obj.getComponent("Component.Text") as Text).text
}

export async function pinch(name: string): Promise<void> {
  const target = findInteractableByName(name, undefined, true)
  if (!target) throw new Error(name + " interactable not found or not enabled")
  await new DefaultLeafInteractor().trigger(target)
  await sleep(200)
}

/** Freeze the clock, stand at the start spot, and press the real Start button. */
export async function startDrill(): Promise<DrillController> {
  await sleep(1500) // cards build their UIKit buttons on start
  const ctl = controller()
  ctl.manualTime = true
  ctl.simulatedHead = STANDING
  ctl.reset()
  await nextFrame()
  await pinch("StartButton")
  return ctl
}

/** Advance drill time, then let views catch up for a frame. */
export async function advance(ctl: DrillController, seconds: number): Promise<void> {
  ctl.advance(seconds)
  await nextFrame()
  await nextFrame()
}
