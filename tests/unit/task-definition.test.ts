// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { renderTaskDefinition } from '../../infra/ecs/render-task-definition.mjs';

const values = {
  IMAGE: 'registry/repo:tag',
  AWS_REGION: 'region',
  ECS_EXECUTION_ROLE_ARN: 'role',
  LOG_GROUP: 'logs',
};

describe('ECS task definition', () => {
  it('keeps staging and production apart', () => {
    const staging = renderTaskDefinition('staging', values);
    const production = renderTaskDefinition('production', values);
    expect(staging.family).not.toBe(production.family);
    expect(staging.containerDefinitions[0]!.environment).toContainEqual({
      name: 'APP_ENV',
      value: 'staging',
    });
    expect(production.containerDefinitions[0]!.environment).toContainEqual({
      name: 'APP_ENV',
      value: 'production',
    });
  });

  it('references secrets by ARN and leaves unset values out', () => {
    expect(renderTaskDefinition('staging', values).containerDefinitions[0]!.secrets).toEqual([]);
    const [web] = renderTaskDefinition('staging', { ...values, APP_SECRET_ARN: 'arn' }).containerDefinitions;
    expect(web!.secrets).toContainEqual({ name: 'RESEND_API_KEY', valueFrom: 'arn:RESEND_API_KEY::' });
    expect(web!.environment.map((entry: { name: string }) => entry.name)).not.toContain('RESEND_FROM_EMAIL');
  });

  it('refuses unknown environments and names what is missing', () => {
    expect(() => renderTaskDefinition('preview', values)).toThrow('Unknown environment');
    expect(() => renderTaskDefinition('staging', { ...values, LOG_GROUP: '' })).toThrow('LOG_GROUP');
  });
});
