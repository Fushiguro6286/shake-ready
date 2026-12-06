import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {Crit2DropLightsTable} from "./Crit2DropLightsTable"
import {Crit2NoDropShowsDropFirst} from "./Crit2NoDropShowsDropFirst"
import {Crit3HoldFillsMeter} from "./Crit3HoldFillsMeter"
import {Crit3LetGoShowsHoldOn} from "./Crit3LetGoShowsHoldOn"
import {ExtraNoCover} from "./ExtraNoCover"
import {Crit1ArmStartsQuake} from "./Crit1ArmStartsQuake"
import {Crit4DoorwayCard} from "./Crit4DoorwayCard"
import {Crit4ExitPathCard} from "./Crit4ExitPathCard"
import {ExtraDoorwayAfterDrop} from "./ExtraDoorwayAfterDrop"
import {ExtraLetGoMidQuake} from "./ExtraLetGoMidQuake"
import {TimelineImpactZones} from "./TimelineImpactZones"
import {ScoreHitsAvoided} from "./ScoreHitsAvoided"
import {Stage3TagAndFix} from "./Stage3TagAndFix"
import {Crit5LabelsAndReplay} from "./Crit5LabelsAndReplay"
import {ExtraFailShowMeWhy} from "./ExtraFailShowMeWhy"
import {ExtraStopFromEveryState} from "./ExtraStopFromEveryState"
import {Stage5Options} from "./Stage5Options"
import {DeviceRealRoom} from "./DeviceRealRoom"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "crit2-drop-lights-table", typename: Crit2DropLightsTable.getTypeName()},
    {id: "crit2-no-drop-shows-drop-first", typename: Crit2NoDropShowsDropFirst.getTypeName()},
    {id: "crit3-hold-fills-meter", typename: Crit3HoldFillsMeter.getTypeName()},
    {id: "crit3-let-go-shows-hold-on", typename: Crit3LetGoShowsHoldOn.getTypeName()},
    {id: "extra-no-cover", typename: ExtraNoCover.getTypeName()},
    {id: "crit1-arm-starts-quake", typename: Crit1ArmStartsQuake.getTypeName()},
    {id: "crit4-doorway-card", typename: Crit4DoorwayCard.getTypeName()},
    {id: "crit4-exit-path-card", typename: Crit4ExitPathCard.getTypeName()},
    {id: "extra-doorway-after-drop", typename: ExtraDoorwayAfterDrop.getTypeName()},
    {id: "extra-let-go-mid-quake", typename: ExtraLetGoMidQuake.getTypeName()},
    {id: "timeline-impact-zones", typename: TimelineImpactZones.getTypeName()},
    {id: "score-hits-avoided", typename: ScoreHitsAvoided.getTypeName()},
    {id: "stage3-tag-and-fix", typename: Stage3TagAndFix.getTypeName()},
    {id: "crit5-labels-and-replay", typename: Crit5LabelsAndReplay.getTypeName()},
    {id: "extra-fail-show-me-why", typename: ExtraFailShowMeWhy.getTypeName()},
    {id: "extra-stop-from-every-state", typename: ExtraStopFromEveryState.getTypeName()},
    {id: "stage5-options", typename: Stage5Options.getTypeName()},
    {id: "device-real-room", typename: DeviceRealRoom.getTypeName()},
  ]
}
