import {scenariosIndex} from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import {ScenarioMetadata} from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import {Crit2DropLightsTable} from "./Crit2DropLightsTable"
import {Crit2NoDropShowsDropFirst} from "./Crit2NoDropShowsDropFirst"
import {Crit3HoldFillsMeter} from "./Crit3HoldFillsMeter"
import {Crit3LetGoShowsHoldOn} from "./Crit3LetGoShowsHoldOn"
import {ExtraNoCover} from "./ExtraNoCover"

@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    {id: "crit2-drop-lights-table", typename: Crit2DropLightsTable.getTypeName()},
    {id: "crit2-no-drop-shows-drop-first", typename: Crit2NoDropShowsDropFirst.getTypeName()},
    {id: "crit3-hold-fills-meter", typename: Crit3HoldFillsMeter.getTypeName()},
    {id: "crit3-let-go-shows-hold-on", typename: Crit3LetGoShowsHoldOn.getTypeName()},
    {id: "extra-no-cover", typename: ExtraNoCover.getTypeName()},
  ]
}
