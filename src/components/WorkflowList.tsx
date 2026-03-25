import type { Workflow } from '../types';
import './WorkflowList.css';

interface WorkflowListProps {
  workflows: Workflow[];
  onSelect: (workflow: Workflow) => void;
  onRun: (workflow: Workflow) => void;
  onNew: () => void;
}

export function WorkflowList({ workflows, onSelect, onRun, onNew }: WorkflowListProps) {
  return (
    <div className="workflow-list">
      <div className="workflow-list__header">
        <h2>Workflows</h2>
        <button className="btn btn--primary" onClick={onNew}>
          + New Workflow
        </button>
      </div>
      <div className="workflow-list__grid">
        {workflows.map((wf) => (
          <div key={wf.id} className="workflow-card" onClick={() => onSelect(wf)}>
            <h3 className="workflow-card__name">{wf.name}</h3>
            <p className="workflow-card__desc">{wf.description}</p>
            <div className="workflow-card__footer">
              <span className="workflow-card__steps">
                {wf.steps.length} step{wf.steps.length !== 1 ? 's' : ''}
              </span>
              <button
                className="btn btn--small btn--success"
                onClick={(e) => {
                  e.stopPropagation();
                  onRun(wf);
                }}
              >
                Run
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
