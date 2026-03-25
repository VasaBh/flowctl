import { useState } from 'react';
import type { Workflow } from './types';
import { sampleWorkflows } from './data';
import { WorkflowList } from './components/WorkflowList';
import { WorkflowDetail } from './components/WorkflowDetail';
import { WorkflowRunner } from './components/WorkflowRunner';
import { WorkflowForm } from './components/WorkflowForm';
import './App.css';

type View =
  | { type: 'list' }
  | { type: 'detail'; workflow: Workflow }
  | { type: 'run'; workflow: Workflow }
  | { type: 'form'; workflow?: Workflow };

function App() {
  const [workflows, setWorkflows] = useState<Workflow[]>(sampleWorkflows);
  const [view, setView] = useState<View>({ type: 'list' });

  const handleSave = (workflow: Workflow) => {
    setWorkflows((prev) => {
      const exists = prev.find((w) => w.id === workflow.id);
      if (exists) {
        return prev.map((w) => (w.id === workflow.id ? workflow : w));
      }
      return [...prev, workflow];
    });
    setView({ type: 'detail', workflow });
  };

  const handleDelete = (workflow: Workflow) => {
    if (confirm(`Delete "${workflow.name}"?`)) {
      setWorkflows((prev) => prev.filter((w) => w.id !== workflow.id));
      setView({ type: 'list' });
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1 onClick={() => setView({ type: 'list' })}>flowctl</h1>
        <span className="app__subtitle">Workflow Management Dashboard</span>
      </header>
      <main className="app__main">
        {view.type === 'list' && (
          <WorkflowList
            workflows={workflows}
            onSelect={(wf) => setView({ type: 'detail', workflow: wf })}
            onRun={(wf) => setView({ type: 'run', workflow: wf })}
            onNew={() => setView({ type: 'form' })}
          />
        )}
        {view.type === 'detail' && (
          <WorkflowDetail
            workflow={view.workflow}
            onBack={() => setView({ type: 'list' })}
            onRun={() => setView({ type: 'run', workflow: view.workflow })}
            onEdit={() => setView({ type: 'form', workflow: view.workflow })}
            onDelete={() => handleDelete(view.workflow)}
          />
        )}
        {view.type === 'run' && (
          <WorkflowRunner
            workflow={view.workflow}
            onBack={() => setView({ type: 'detail', workflow: view.workflow })}
          />
        )}
        {view.type === 'form' && (
          <WorkflowForm
            workflow={view.workflow}
            existingIds={workflows.map((w) => w.id)}
            onSave={handleSave}
            onCancel={() =>
              view.workflow
                ? setView({ type: 'detail', workflow: view.workflow })
                : setView({ type: 'list' })
            }
          />
        )}
      </main>
    </div>
  );
}

export default App;
