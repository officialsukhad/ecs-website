/**
 * Prints the ECS task definition for one environment.
 *
 *   node infra/ecs/render-task-definition.mjs staging
 *
 * Account-specific values come from environment variables, so none are kept in the repository.
 */
import { pathToFileURL } from 'node:url';

/** Fargate only accepts certain CPU and memory pairs. */
const SIZES = {
  staging: { cpu: '256', memory: '512' },
  production: { cpu: '512', memory: '1024' },
};

const REQUIRED = ['IMAGE', 'AWS_REGION', 'ECS_EXECUTION_ROLE_ARN', 'LOG_GROUP'];

export function renderTaskDefinition(environment, values) {
  if (!Object.hasOwn(SIZES, environment)) throw new Error(`Unknown environment "${environment}".`);
  const missing = REQUIRED.filter((name) => !values[name]);
  if (missing.length) throw new Error(`Missing: ${missing.join(', ')}. See docs/deployment.md.`);

  const plain = {
    APP_ENV: environment,
    TRUSTED_PROXY_HOPS: '1',
    RESEND_FROM_EMAIL: values.RESEND_FROM_EMAIL,
    CONTACT_TO_EMAIL: values.CONTACT_TO_EMAIL,
  };

  return {
    family: `ecs-website-${environment}`,
    requiresCompatibilities: ['FARGATE'],
    networkMode: 'awsvpc',
    ...SIZES[environment],
    runtimePlatform: { cpuArchitecture: 'X86_64', operatingSystemFamily: 'LINUX' },
    executionRoleArn: values.ECS_EXECUTION_ROLE_ARN,
    containerDefinitions: [
      {
        name: 'web',
        image: values.IMAGE,
        essential: true,
        portMappings: [{ containerPort: 3000, protocol: 'tcp' }],
        environment: Object.entries(plain)
          .filter(([, value]) => value)
          .map(([name, value]) => ({ name, value })),
        // One Secrets Manager secret holding a JSON object with these two keys.
        secrets: values.APP_SECRET_ARN
          ? ['GITHUB_TOKEN', 'RESEND_API_KEY'].map((name) => ({
              name,
              valueFrom: `${values.APP_SECRET_ARN}:${name}::`,
            }))
          : [],
        readonlyRootFilesystem: true,
        linuxParameters: { initProcessEnabled: true, capabilities: { drop: ['ALL'] } },
        healthCheck: {
          command: [
            'CMD',
            'node',
            '-e',
            "fetch('http://127.0.0.1:3000/api/health').then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1))",
          ],
          interval: 30,
          timeout: 5,
          retries: 3,
          startPeriod: 15,
        },
        stopTimeout: 30,
        logConfiguration: {
          logDriver: 'awslogs',
          options: {
            'awslogs-group': values.LOG_GROUP,
            'awslogs-region': values.AWS_REGION,
            'awslogs-stream-prefix': 'web',
          },
        },
      },
    ],
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(renderTaskDefinition(process.argv[2], process.env), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
