import type { Workflow } from '../types';
import { useWorkflowRunner } from '../hooks/useWorkflowRunner';
import { StepCard } from './StepCard';
import './WorkflowRunner.css';

interface WorkflowRunnerProps {
  workflow: Workflow;
  onBack: () => void;
}

export function WorkflowRunner({ workflow, onBack }: WorkflowRunnerProps) {
  const { steps, running, done, start, overallStatus } = useWorkflowRunner(workflow);

  const completedCount = steps.filter(
    (s) => s.status === 'success' || s.status === 'failed' || s.status === 'skipped'
  ).length;
  const progress = workflow.steps.length > 0 ? (completedCount / workflow.steps.length) * 100 : 0;

  return (
    <div className="workflow-runner">
      <button className="btn btn--link" onClick={onBack}>
        &larr; Back to Workflows
      </button>

      <div className="workflow-runner__header">
        <h2>Running: {workflow.name}</h2>
        <div className="workflow-runner__controls">
          {!running && !done && (
            <button className="btn btn--success" onClick={start}>
              Start
            </button>
          )}
          {!running && done && (
            <button className="btn btn--primary" onClick={start}>
              Re-run
            </button>
          )}
          {running && (
            <span className="workflow-runner__status workflow-runner__status--running">
              Running...
            </span>
          )}
        </div>
      </div>

      <div className="workflow-runner__progress">
        <div className="workflow-runner__progress-bar">
          <div
            className={`workflow-runner__progress-fill workflow-runner__progress-fill--${overallStatus}`}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="workflow-runner__progress-text">
          {completedCount}/{workflow.steps.length} steps
        </span>
      </div>

      {done && (
        <div className={`workflow-runner__result workflow-runner__result--${overallStatus}`}>
          {overallStatus === 'success'
            ? 'Workflow completed successfully!'
            : 'Workflow failed.'}
        </div>
      )}

      <div className="workflow-runner__steps">
        {workflow.steps.map((step) => (
          <StepCard
            key={step.id}
            step={step}
            execution={steps.find((s) => s.stepId === step.id)}
            allSteps={workflow.steps}
          />
        ))}
      </div>
    </div>
  );
}
