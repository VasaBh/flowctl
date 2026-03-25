export interface Step {
  id: string;
  name: string;
  command: string;
  dependsOn: string[];
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  steps: Step[];
}

export type StepStatus = 'pending' | 'running' | 'success' | 'failed' | 'skipped';

export interface StepExecution {
  stepId: string;
  status: StepStatus;
  output: string;
  duration: number;
}

export interface Execution {
  workflowId: string;
  status: 'running' | 'success' | 'failed';
  steps: StepExecution[];
  startedAt: number;
}
