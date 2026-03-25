import type { Workflow } from '../types';
import { StepCard } from './StepCard';
import './WorkflowDetail.css';

interface WorkflowDetailProps {
  workflow: Workflow;
  onBack: () => void;
  onRun: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function WorkflowDetail({ workflow, onBack, onRun, onEdit, onDelete }: WorkflowDetailProps) {
  const parallelGroups = getParallelGroups(workflow);

  return (
    <div className="workflow-detail">
      <button className="btn btn--link" onClick={onBack}>
        &larr; Back to Workflows
      </button>
      <div className="workflow-detail__header">
        <div>
          <h2>{workflow.name}</h2>
          <p className="workflow-detail__desc">{workflow.description}</p>
        </div>
        <div className="workflow-detail__actions">
          <button className="btn btn--success" onClick={onRun}>
            Run
          </button>
          <button className="btn btn--secondary" onClick={onEdit}>
            Edit
          </button>
          <button className="btn btn--danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      <h3>Execution Plan</h3>
      <div className="workflow-detail__plan">
        {parallelGroups.map((group, i) => (
          <div key={i} className="workflow-detail__group">
            <div className="workflow-detail__group-label">
              Stage {i + 1}
              {group.length > 1 ? ' (parallel)' : ''}
            </div>
            {group.map((step) => (
              <StepCard key={step.id} step={step} allSteps={workflow.steps} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function getParallelGroups(workflow: Workflow) {
  const { steps } = workflow;
  const groups: typeof steps[] = [];
  const placed = new Set<string>();

  while (placed.size < steps.length) {
    const group = steps.filter(
      (s) =>
        !placed.has(s.id) &&
        s.dependsOn.every((dep) => placed.has(dep))
    );
    if (group.length === 0) break;
    groups.push(group);
    group.forEach((s) => placed.add(s.id));
  }

  return groups;
}
