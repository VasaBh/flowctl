import type { Step, StepExecution } from '../types';
import './StepCard.css';

interface StepCardProps {
  step: Step;
  execution?: StepExecution;
  allSteps?: Step[];
}

const statusIcons: Record<string, string> = {
  pending: '\u25CB',
  running: '\u25D4',
  success: '\u2713',
  failed: '\u2717',
  skipped: '\u2014',
};

export function StepCard({ step, execution, allSteps }: StepCardProps) {
  const status = execution?.status || 'pending';
  const depNames = step.dependsOn
    .map((depId) => allSteps?.find((s) => s.id === depId)?.name || depId)
    .join(', ');

  return (
    <div className={`step-card step-card--${status}`}>
      <div className="step-card__header">
        <span className={`step-card__icon step-card__icon--${status}`}>
          {statusIcons[status]}
        </span>
        <span className="step-card__name">{step.name}</span>
        {execution?.duration ? (
          <span className="step-card__duration">
            {(execution.duration / 1000).toFixed(1)}s
          </span>
        ) : null}
      </div>
      <div className="step-card__command">
        <code>{step.command}</code>
      </div>
      {depNames && (
        <div className="step-card__deps">
          Depends on: {depNames}
        </div>
      )}
      {execution?.output && (
        <div className="step-card__output">
          <pre>{execution.output}</pre>
        </div>
      )}
    </div>
  );
}
