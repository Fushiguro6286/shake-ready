import {CONFIG} from "./Config"
import {DrillController} from "./DrillController"
import {DrillState} from "./DrillStateMachine"
import {QuakePlayer} from "./QuakePlayer"
import {intensity} from "./QuakeTimeline"

const SHAKING: DrillState[] = ["Shaking", "Dropped", "Covered", "Holding", "Replay"]
const capped = (v: number) => v * CONFIG.volumeCap

/** Rumble from below, a thud at each landing point, a gentle tone on failing. Reacts only. */
@component
export class QuakeAudio extends BaseScriptComponent {
  @input controller: DrillController
  @input player: QuakePlayer
  @input
  @hint("Looping rumble on an object under the floor")
  rumble: AudioComponent
  @input
  @hint("A small pool of spatial sources; each landing takes the next one")
  thudSources: AudioComponent[]
  @input thudTracks: AudioTrackAsset[]
  @input failTone: AudioComponent
  @input tagPop: AudioComponent
  @input successChime: AudioComponent

  private nextThud = 0
  private tagCount = 0

  onAwake(): void {
    this.createEvent("OnStartEvent").bind(() => this.onStart())
    this.createEvent("UpdateEvent").bind(() => this.onUpdate())
  }

  /** Test hook: is the rumble playing right now? */
  get rumbling(): boolean {
    return this.rumble.isPlaying()
  }

  private onStart(): void {
    for (const a of [this.rumble].concat(this.thudSources)) {
      a.spatialAudio.enabled = true
      a.spatialAudio.positionEffect.enabled = true
      a.spatialAudio.distanceEffect.enabled = true
    }
    for (const a of this.thudSources) a.playbackMode = Audio.PlaybackMode.LowLatency
    this.controller.sm.onChange((s) => this.onState(s))
    this.player.onImpact((_f, p) => this.thud(p))
  }

  private onState(s: DrillState): void {
    const live = SHAKING.indexOf(s) >= 0 && !(s === "Replay" && this.controller.sm.replayDone)
    if (live) {
      if (!this.rumble.isPlaying()) {
        this.rumble.volume = 0
        this.rumble.play(-1)
      }
    } else {
      // Any end of the quake (fail, success, Stop/Try again) silences it.
      if (this.rumble.isPlaying()) this.rumble.stop(false)
      for (const a of this.thudSources) if (a.isPlaying()) a.stop(false)
    }
    if (s === "Fail") play(this.failTone, CONFIG.failToneVolume)
    if (s === "Success") play(this.successChime, CONFIG.chimeVolume)
    const tags = this.controller.sm.tagged.length
    if (tags > this.tagCount) play(this.tagPop, CONFIG.popVolume)
    this.tagCount = tags
  }

  private onUpdate(): void {
    const sm = this.controller.sm
    if (SHAKING.indexOf(sm.state) >= 0 && this.rumble.isPlaying()) {
      // The rumble builds and fades with the quake; never fully silent while shaking.
      const low = sm.lowIntensity ? CONFIG.lowRumble : 1
      this.rumble.volume = capped(CONFIG.rumbleVolume * low * Math.max(0.15, intensity(sm.quakeTime)))
    }
  }

  private thud(worldPos: vec3): void {
    if (this.thudSources.length === 0 || this.thudTracks.length === 0) return
    const src = this.thudSources[this.nextThud % this.thudSources.length]
    src.getSceneObject().getTransform().setWorldPosition(worldPos)
    src.audioTrack = this.thudTracks[this.nextThud % this.thudTracks.length]
    src.volume = capped(CONFIG.thudVolume)
    src.play(1)
    this.nextThud++
  }
}

function play(a: AudioComponent, volume: number): void {
  a.volume = capped(volume)
  a.play(1)
}
