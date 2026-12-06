import {DefaultLeafInteractor} from "Leaf.lspkg/Interactors/interactor/DefaultLeafInteractor"
import {findInteractableByName} from "Leaf.lspkg/Interactors/InteractableUtils"
import {DEFAULT_EVENT_TIMEOUT_MS, findSceneObjectByName, nextFrame, sleep} from "Leaf.lspkg/Utils/common/Utils"
import {CONFIG} from "../Drill/Config"
import {DrillController} from "../Drill/DrillController"
import {QuakeAudio} from "../Drill/QuakeAudio"
import {GhostReplay} from "../Drill/GhostReplay"
import {Head, TAG_IDS} from "../Drill/DrillStateMachine"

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
  const hand = new DefaultLeafInteractor()
  hand.eventTimeoutMs = DEFAULT_EVENT_TIMEOUT_MS // a missed pinch fails with a named error instead of hanging
  await hand.trigger(target)
  await sleep(200)
}

export const DOORWAY: Head = {x: 150, y: 150, z: 235} // standing inside the door frame
export const ON_EXIT_PATH: Head = {x: 85, y: 150, z: 130} // partway from the start spot to the door

export function ghosts(): GhostReplay {
  const obj = findSceneObjectByName("QuakeSystem")
  if (!obj) throw new Error("QuakeSystem not found")
  return obj.getComponent(GhostReplay.getTypeName()) as GhostReplay
}

export function quakeAudio(): QuakeAudio {
  const obj = findSceneObjectByName("QuakeSystem")
  if (!obj) throw new Error("QuakeSystem not found")
  return obj.getComponent(QuakeAudio.getTypeName()) as QuakeAudio
}

/** Freeze the clock, stand at the start spot, press Start, then the real "Arm drill" button (demo mode). */
export async function armDrill(): Promise<DrillController> {
  await sleep(1500) // cards build their UIKit buttons on start
  const ctl = controller()
  ctl.manualTime = true
  ctl.simulatedHead = STANDING
  ctl.reset()
  ctl.sm.demoMode = true
  ctl.sm.lowIntensity = false
  ctl.sm.cantDrop = false
  ctl.sm.tagged = TAG_IDS.slice() // the tagging itself is covered by Stage3TagAndFix
  await nextFrame()
  await pinch("StartButton")
  await pinch("ArmButton")
  return ctl
}

/** Arm, then wait out the demo delay: returns with the quake just started (DROP cue showing). */
export async function startDrill(): Promise<DrillController> {
  const ctl = await armDrill()
  await advance(ctl, CONFIG.demoArmedDelay + 0.05)
  return ctl
}

/** Advance drill time, then let views catch up for a frame. */
export async function advance(ctl: DrillController, seconds: number): Promise<void> {
  ctl.advance(seconds)
  await nextFrame()
  await nextFrame()
}
