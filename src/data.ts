import type { Workflow } from './types';

export const sampleWorkflows: Workflow[] = [
  {
    id: 'hello-world',
    name: 'Hello World',
    description: 'A simple single-step workflow that prints a greeting.',
    steps: [
      {
        id: 'greet',
        name: 'Say Hello',
        command: 'echo "Hello from flowctl!"',
        dependsOn: [],
      },
    ],
  },
  {
    id: 'build-and-test',
    name: 'Build & Test',
    description: 'Install dependencies, build the project, then run tests.',
    steps: [
      {
        id: 'install',
        name: 'Install Dependencies',
        command: 'npm install',
        dependsOn: [],
      },
      {
        id: 'build',
        name: 'Build',
        command: 'npm run build',
        dependsOn: ['install'],
      },
      {
        id: 'test',
        name: 'Run Tests',
        command: 'npm test',
        dependsOn: ['build'],
      },
    ],
  },
  {
    id: 'ci-pipeline',
    name: 'CI Pipeline',
    description: 'Lint and test in parallel, then build and deploy through staging to production.',
    steps: [
      {
        id: 'lint',
        name: 'Lint',
        command: 'npm run lint',
        dependsOn: [],
      },
      {
        id: 'test',
        name: 'Test',
        command: 'npm test',
        dependsOn: [],
      },
      {
        id: 'build',
        name: 'Build',
        command: 'npm run build',
        dependsOn: ['lint', 'test'],
      },
      {
        id: 'deploy-staging',
        name: 'Deploy to Staging',
        command: 'deploy --env staging',
        dependsOn: ['build'],
      },
      {
        id: 'deploy-prod',
        name: 'Deploy to Production',
        command: 'deploy --env production',
        dependsOn: ['deploy-staging'],
      },
    ],
  },
  {
    id: 'data-pipeline',
    name: 'Data Pipeline',
    description: 'Extract and transform data in parallel, then load and generate a report.',
    steps: [
      {
        id: 'extract',
        name: 'Extract Data',
        command: 'python extract.py --source=db',
        dependsOn: [],
      },
      {
        id: 'transform',
        name: 'Transform Data',
        command: 'python transform.py --format=parquet',
        dependsOn: [],
      },
      {
        id: 'load',
        name: 'Load Data',
        command: 'python load.py --target=warehouse',
        dependsOn: ['extract', 'transform'],
      },
      {
        id: 'report',
        name: 'Generate Report',
        command: 'python report.py --output=summary.pdf',
        dependsOn: ['load'],
      },
    ],
  },
];
