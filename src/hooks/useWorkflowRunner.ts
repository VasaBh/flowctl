import { useCallback, useRef, useState } from 'react';
import type { StepExecution, StepStatus, Workflow } from '../types';

const STEP_OUTPUTS: Record<string, string> = {
  default: 'Done.',
};

function getOutput(stepName: string): string {
  return STEP_OUTPUTS[stepName] || `${stepName} completed successfully.`;
}

function randomDelay(): number {
  return 1000 + Math.random() * 2000;
}

export function useWorkflowRunner(workflow: Workflow) {
  const [steps, setSteps] = useState<StepExecution[]>(() =>
    workflow.steps.map((s) => ({
      stepId: s.id,
      status: 'pending' as StepStatus,
      output: '',
      duration: 0,
    }))
  );
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const completedRef = useRef<Set<string>>(new Set());
  const failedRef = useRef<Set<string>>(new Set());

  const updateStep = useCallback(
    (stepId: string, update: Partial<StepExecution>) => {
      setSteps((prev) =>
        prev.map((s) => (s.stepId === stepId ? { ...s, ...update } : s))
      );
    },
    []
  );

  const runStep = useCallback(
    (stepId: string): Promise<boolean> => {
      const step = workflow.steps.find((s) => s.id === stepId)!;
      const startTime = Date.now();
      updateStep(stepId, { status: 'running', output: `Running: ${step.command}` });

      return new Promise((resolve) => {
        const delay = randomDelay();
        setTimeout(() => {
          // ~15% chance of failure for demo purposes
          const success = Math.random() > 0.15;
          const duration = Date.now() - startTime;
          if (success) {
            completedRef.current.add(stepId);
            updateStep(stepId, {
              status: 'success',
              output: getOutput(step.name),
              duration,
            });
          } else {
            failedRef.current.add(stepId);
            updateStep(stepId, {
              status: 'failed',
              output: `Error: ${step.command} exited with code 1`,
              duration,
            });
          }
          resolve(success);
        }, delay);
      });
    },
    [workflow, updateStep]
  );

  const start = useCallback(async () => {
    setRunning(true);
    setDone(false);
    completedRef.current = new Set();
    failedRef.current = new Set();
    setSteps(
      workflow.steps.map((s) => ({
        stepId: s.id,
        status: 'pending',
        output: '',
        duration: 0,
      }))
    );

    const pending = new Set(workflow.steps.map((s) => s.id));

    const canRun = (stepId: string): boolean => {
      const step = workflow.steps.find((s) => s.id === stepId)!;
      return step.dependsOn.every((dep) => completedRef.current.has(dep));
    };

    const shouldSkip = (stepId: string): boolean => {
      const step = workflow.steps.find((s) => s.id === stepId)!;
      return step.dependsOn.some((dep) => failedRef.current.has(dep) || skippedIds.has(dep));
    };

    const skippedIds = new Set<string>();

    while (pending.size > 0) {
      const ready: string[] = [];
      const toSkip: string[] = [];

      for (const id of pending) {
        if (shouldSkip(id)) {
          toSkip.push(id);
        } else if (canRun(id)) {
          ready.push(id);
        }
      }

      for (const id of toSkip) {
        pending.delete(id);
        skippedIds.add(id);
        failedRef.current.add(id);
        updateStep(id, { status: 'skipped', output: 'Skipped due to failed dependency.' });
      }

      if (ready.length === 0 && pending.size > 0) {
        // Wait a tick for in-flight steps
        await new Promise((r) => setTimeout(r, 100));
        continue;
      }

      if (ready.length === 0) break;

      const results = await Promise.all(
        ready.map(async (id) => {
          pending.delete(id);
          return runStep(id);
        })
      );

      // If all ready steps failed and nothing else can proceed, we'll catch it next iteration
      void results;
    }

    setRunning(false);
    setDone(true);
  }, [workflow, runStep, updateStep]);

  const overallStatus = done
    ? steps.some((s) => s.status === 'failed' || s.status === 'skipped')
      ? 'failed'
      : 'success'
    : running
      ? 'running'
      : 'idle';

  return { steps, running, done, start, overallStatus };
}
