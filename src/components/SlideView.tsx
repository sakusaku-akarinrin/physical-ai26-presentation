import { memo, type ReactElement } from 'react';
import type { Slide } from '../lib/types';
import { ACT_COLOR } from '../lib/project';
import { useDeck } from '../lib/deckContext';
import { DeckMap, ClosingLab } from './viz/TitleDeck';
import { WhyLoop, LevelSwitch, StackLayers, WorkflowLoop, TaskTrio, Deliverables } from './viz/Act1';
import { ResetLab, StateMachine, Recorder, DatasetBars, DiffusionFlow } from './viz/Act2a';
import { PolicyRecipe, RolloutTrials, VerificationStack, AxesPicker, CoverageMath } from './viz/Act2b';
import { TaskRank, GoalLab, SpecLab, CollectionDelta, PipelineStepper, Timeline } from './viz/Act3a';
import { ExpCard, SuccessBoard, CheckpointSweep, LossChart, CoverageExplorer, PerCell } from './viz/Act3b';
import { Limitations, ClaimsLadder, Lessons, FutureWork, ResourcesLab, GlossaryGrid } from './viz/Act4';

/** Slides that should never reserve the narrow copy rail; their visual needs full width. */
const FULL_WIDTH = new Set<string>();

const REGISTRY: Record<string, (props: { slide: Slide }) => ReactElement> = {
  deckMap: DeckMap,
  closingLab: ClosingLab,
  whyLoop: WhyLoop,
  levelSwitch: LevelSwitch,
  stackLayers: StackLayers,
  workflowLoop: WorkflowLoop,
  taskTrio: TaskTrio,
  deliverables: Deliverables,
  resetLab: ResetLab,
  stateMachine: StateMachine,
  recorder: Recorder,
  datasetBars: DatasetBars,
  diffusionFlow: DiffusionFlow,
  policyRecipe: PolicyRecipe,
  rolloutTrials: RolloutTrials,
  verificationStack: VerificationStack,
  axesPicker: AxesPicker,
  coverageMath: CoverageMath,
  taskRank: TaskRank,
  goalLab: GoalLab,
  specLab: SpecLab,
  collectionDelta: CollectionDelta,
  pipelineStepper: PipelineStepper,
  timeline: Timeline,
  expCard: ExpCard,
  successBoard: SuccessBoard,
  checkpointSweep: CheckpointSweep,
  lossChart: LossChart,
  coverageExplorer: CoverageExplorer,
  perCell: PerCell,
  limitations: Limitations,
  claimsLadder: ClaimsLadder,
  lessons: Lessons,
  futureWork: FutureWork,
  resourcesLab: ResourcesLab,
  glossaryGrid: GlossaryGrid,
};

function titleClass(title: string) {
  if (title.length > 76) return 's-title xlong';
  if (title.length > 50) return 's-title long';
  return 's-title';
}

export const SlideView = memo(function SlideView({ slide, index }: { slide: Slide; index: number }) {
  const { deck } = useDeck();
  const act = deck.acts.find((a) => a.id === slide.act) ?? deck.acts[0];
  const Viz = REGISTRY[slide.visual.kind];
  const hasCopy = Boolean((slide.body?.length ?? 0) || (slide.bullets?.length ?? 0) || slide.callout) && !FULL_WIDTH.has(slide.id);
  const showCopy = hasCopy && !FULL_WIDTH.has(slide.id);
  return (
    <div className="deck-slide" style={{ ['--act' as any]: ACT_COLOR[slide.act] ?? '#7dd3fc' }}>
      <header className="s-head">
        <div className="s-kicker-row">
          <div className="s-kicker">
            <span className="act-dot" />
            <b>{act?.label}</b>
            <span className="sep">/</span>
            <span className="kk">{slide.kicker}</span>
          </div>
          <span>{act?.title}</span>
        </div>
        <h2 className={titleClass(slide.title)}>{slide.title}</h2>
        <p className="s-lead">{slide.lead}</p>
      </header>

      <div className="s-body-row">
        {showCopy ? (
          <aside className="s-copy">
            {(slide.body ?? []).map((p, i) => (
              <p key={i}>{p}</p>
            ))}
            {slide.bullets?.length ? (
              <div className="s-bullets">
                {slide.bullets.map((b, i) => (
                  <div className="s-bullet" key={i}>
                    <b>{b.title}</b>
                    <span>{b.text}</span>
                  </div>
                ))}
              </div>
            ) : null}
            {slide.callout ? (
              <div className="s-callout">
                <b>{slide.callout.label}</b>
                <span>{slide.callout.text}</span>
              </div>
            ) : null}
          </aside>
        ) : null}

        <div className={`s-stage${showCopy ? '' : ' full'}`}>
          <div className="panel">
            {Viz ? <Viz slide={slide} /> : <div className="viz"><span className="muted">Unknown visual kind: {slide.visual.kind}</span></div>}
            {slide.visual.caption ? <div className="viz-caption">{slide.visual.caption}</div> : null}
          </div>
        </div>
      </div>

      <footer className="s-foot">
        <div className="foot-left">
          <span className="act-tag">{act?.label}</span>
          <span>· {act?.title}</span>
        </div>
        <span>{deck.meta.footer}</span>
        <span>{String(index + 1).padStart(2, '0')} / {deck.slides.length}</span>
      </footer>
    </div>
  );
});
