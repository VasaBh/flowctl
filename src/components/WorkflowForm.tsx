import { useState } from 'react';
import type { Step, Workflow } from '../types';
import './WorkflowForm.css';

interface WorkflowFormProps {
  workflow?: Workflow;
  existingIds: string[];
  onSave: (workflow: Workflow) => void;
  onCancel: () => void;
}

function generateId(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'workflow';
}

export function WorkflowForm({ workflow, existingIds, onSave, onCancel }: WorkflowFormProps) {
  const [name, setName] = useState(workflow?.name || '');
  const [description, setDescription] = useState(workflow?.description || '');
  const [steps, setSteps] = useState<Step[]>(
    workflow?.steps || [{ id: 'step-1', name: '', command: '', dependsOn: [] }]
  );

  const addStep = () => {
    const num = steps.length + 1;
    setSteps([...steps, { id: `step-${num}`, name: '', command: '', dependsOn: [] }]);
  };

  const removeStep = (index: number) => {
    const removedId = steps[index].id;
    const updated = steps.filter((_, i) => i !== index).map((s) => ({
      ...s,
      dependsOn: s.dependsOn.filter((dep) => dep !== removedId),
    }));
    setSteps(updated);
  };

  const updateStep = (index: number, field: keyof Step, value: string | string[]) => {
    setSteps(
      steps.map((s, i) => (i === index ? { ...s, [field]: value } : s))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = workflow?.id || generateId(name);
    if (!workflow && existingIds.includes(id)) {
      alert('A workflow with a similar name already exists.');
      return;
    }
    onSave({
      id,
      name,
      description,
      steps: steps.map((s, i) => ({
        ...s,
        id: s.id || `step-${i + 1}`,
      })),
    });
  };

  const valid = name.trim() && steps.length > 0 && steps.every((s) => s.name.trim() && s.command.trim());

  return (
    <form className="workflow-form" onSubmit={handleSubmit}>
      <button type="button" className="btn btn--link" onClick={onCancel}>
        &larr; Cancel
      </button>

      <h2>{workflow ? 'Edit Workflow' : 'New Workflow'}</h2>

      <div className="workflow-form__field">
        <label>Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Workflow"
          required
        />
      </div>

      <div className="workflow-form__field">
        <label>Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe what this workflow does..."
          rows={2}
        />
      </div>

      <div className="workflow-form__steps-header">
        <h3>Steps</h3>
        <button type="button" className="btn btn--small btn--primary" onClick={addStep}>
          + Add Step
        </button>
      </div>

      {steps.map((step, i) => (
        <div key={i} className="workflow-form__step">
          <div className="workflow-form__step-header">
            <span className="workflow-form__step-num">#{i + 1}</span>
            {steps.length > 1 && (
              <button
                type="button"
                className="btn btn--small btn--danger"
                onClick={() => removeStep(i)}
              >
                Remove
              </button>
            )}
          </div>
          <div className="workflow-form__step-fields">
            <div className="workflow-form__field">
              <label>Step ID</label>
              <input
                type="text"
                value={step.id}
                onChange={(e) => updateStep(i, 'id', e.target.value)}
                placeholder="step-id"
                required
              />
            </div>
            <div className="workflow-form__field">
              <label>Name</label>
              <input
                type="text"
                value={step.name}
                onChange={(e) => updateStep(i, 'name', e.target.value)}
                placeholder="Step Name"
                required
              />
            </div>
            <div className="workflow-form__field">
              <label>Command</label>
              <input
                type="text"
                value={step.command}
                onChange={(e) => updateStep(i, 'command', e.target.value)}
                placeholder="echo 'hello'"
                required
              />
            </div>
            {i > 0 && (
              <div className="workflow-form__field">
                <label>Depends On</label>
                <div className="workflow-form__deps">
                  {steps.slice(0, i).map((prev) => (
                    <label key={prev.id} className="workflow-form__dep-check">
                      <input
                        type="checkbox"
                        checked={step.dependsOn.includes(prev.id)}
                        onChange={(e) => {
                          const deps = e.target.checked
                            ? [...step.dependsOn, prev.id]
                            : step.dependsOn.filter((d) => d !== prev.id);
                          updateStep(i, 'dependsOn', deps);
                        }}
                      />
                      {prev.name || prev.id}
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}

      <div className="workflow-form__footer">
        <button type="button" className="btn btn--secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn btn--primary" disabled={!valid}>
          {workflow ? 'Save Changes' : 'Create Workflow'}
        </button>
      </div>
    </form>
  );
}
