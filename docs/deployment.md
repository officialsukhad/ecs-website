# Deploying to AWS ECS

Nothing here has been created or deployed. The repository contains the image, the workflows and the task definition; this guide covers what you need to set up in AWS and GitHub. Set up staging completely first, then repeat for production.

Values in `<ANGLE_BRACKETS>` are yours to fill in. None are known to the repository.

## How it fits together

```text
push to staging ─▶ CI ─▶ image to ECR ─▶ ECS service (staging)    ◀─ ALB ◀─ staging.sukhad.online
push to main    ─▶ CI ─▶ image to ECR ─▶ ECS service (production) ◀─ ALB ◀─ www.sukhad.online
```

Fargate is used because the site is one small stateless container; there are no servers to patch and nothing that needs ECS on EC2.

## 1. Decide these first

| Decision        | Suggestion                                                                                 |
| --------------- | ------------------------------------------------------------------------------------------ |
| AWS account     | One account works. Separate accounts for staging and production isolate them better.       |
| Region          | One close to most visitors.                                                                |
| Load balancer   | One shared ALB with a rule per hostname costs less than two. It is the largest fixed cost. |
| Production size | Two tasks survive the loss of one availability zone. One is cheaper.                       |

## 2. Create the shared resources

1. **ECR repository** for images, with scan on push. Add a lifecycle rule that keeps, say, the last 20 images with each of the prefixes `staging-` and `production-`.
2. **ACM certificate** in the same region for `www.sukhad.online`, `sukhad.online` and `staging.sukhad.online`, validated through DNS.
3. **VPC** with two public subnets in different availability zones. The default VPC is enough. Give tasks a public IP so they can reach ECR and GitHub without a NAT gateway; their security group still blocks visitors.
4. **Security groups:** the load balancer accepts 80 and 443 from anywhere. Tasks accept 3000 only from the load balancer's group.
5. **Application Load Balancer** across both subnets. Port 80 redirects to 443. Port 443 uses the certificate, with one rule per hostname.
6. **GitHub OIDC provider** in IAM: URL `https://token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.

## 3. Create these for each environment

1. **Target group:** type IP, HTTP, port 3000, health check path `/api/health`, success code 200. A deregistration delay of 30 seconds speeds up deployments. Attach it to the hostname rule. Production's rule should cover both `www.sukhad.online` and `sukhad.online`; the app redirects the second to the first.
2. **CloudWatch log group**, for example `/ecs/ecs-website-staging`, with a retention period such as 30 days.
3. **Secrets Manager secret** (optional) containing JSON with both keys. The deployment references both, so keep a key even if its value is a placeholder you will fill in later:

   ```json
   { "GITHUB_TOKEN": "<TOKEN>", "RESEND_API_KEY": "<KEY>" }
   ```

   Skip the secret entirely if you want neither. The site works without it.

4. **Execution role**, trusted by `ecs-tasks.amazonaws.com`, with the managed policy `AmazonECSTaskExecutionRolePolicy`. If you made a secret, also allow `secretsmanager:GetSecretValue` on that secret only. The app calls no AWS services, so it needs no task role.
5. **Deploy role** for GitHub Actions:
   - Trust policy: [`infra/ecs/trust-policy.json`](../infra/ecs/trust-policy.json), with `<ENVIRONMENT>` set to `staging` or `production`.
   - Permissions: [`infra/ecs/deploy-policy.json`](../infra/ecs/deploy-policy.json).

   The numbers in the trust policy are GitHub's permanent ids for the account and repository. Repositories created after 15 July 2026 [include them in the token](https://github.blog/changelog/2026-04-23-immutable-subject-claims-for-github-actions-oidc-tokens), and this one was. If AWS answers "Not authorized to perform sts:AssumeRoleWithWebIdentity", compare the `sub` value in CloudTrail with the policy.

6. **ECS cluster and service.** Creating a service needs a first task definition, and that needs a first image:

   ```bash
   # Push a first image
   aws ecr get-login-password --region <REGION> | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com
   docker build --platform linux/amd64 -t <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/<ECR_REPOSITORY>:first .
   docker push <ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/<ECR_REPOSITORY>:first

   # Register the first task definition
   export IMAGE=<ACCOUNT_ID>.dkr.ecr.<REGION>.amazonaws.com/<ECR_REPOSITORY>:first
   export AWS_REGION=<REGION> ECS_EXECUTION_ROLE_ARN=<ARN> LOG_GROUP=<LOG_GROUP> APP_SECRET_ARN=<ARN_OR_EMPTY>
   node infra/ecs/render-task-definition.mjs staging > /tmp/task.json
   aws ecs register-task-definition --cli-input-json file:///tmp/task.json

   # Create the service
   aws ecs create-cluster --cluster-name <ECS_CLUSTER>
   aws ecs create-service \
     --cluster <ECS_CLUSTER> --service-name <ECS_SERVICE> \
     --task-definition ecs-website-staging --desired-count 1 --launch-type FARGATE \
     --health-check-grace-period-seconds 30 \
     --deployment-configuration "deploymentCircuitBreaker={enable=true,rollback=true},minimumHealthyPercent=100,maximumPercent=200" \
     --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_A>,<SUBNET_B>],securityGroups=[<TASK_SECURITY_GROUP>],assignPublicIp=ENABLED}" \
     --load-balancers "targetGroupArn=<TARGET_GROUP_ARN>,containerName=web,containerPort=3000"
   ```

7. **DNS:** point the hostname at the load balancer. Production currently serves the existing site, so change its record last, after checking the new service through the load balancer. Lower the record's TTL a day earlier so you can switch back quickly.

## 4. Configure GitHub

In **Settings → Environments**, create `staging` and `production`. Limit each to its own branch. For `production`, add yourself as a required reviewer, so a merge still waits for your approval before it deploys.

Add these as environment **variables** in each. None are secret.

| Variable                 | Value                                                          |
| ------------------------ | -------------------------------------------------------------- |
| `AWS_REGION`             | Region of the service                                          |
| `AWS_DEPLOY_ROLE_ARN`    | Deploy role from step 3.5                                      |
| `ECR_REPOSITORY`         | Repository name, without the registry address                  |
| `ECS_CLUSTER`            | Cluster name                                                   |
| `ECS_SERVICE`            | Service name                                                   |
| `ECS_EXECUTION_ROLE_ARN` | Execution role from step 3.4                                   |
| `LOG_GROUP`              | Log group name                                                 |
| `SITE_URL`               | `https://staging.sukhad.online` or `https://www.sukhad.online` |
| `APP_SECRET_ARN`         | Optional. Full ARN of the secret                               |
| `RESEND_FROM_EMAIL`      | Optional. Verified sender for the contact form                 |
| `CONTACT_TO_EMAIL`       | Optional. Where messages arrive                                |

Then, in **Settings → Secrets and variables → Actions → Variables**, add the switches at repository level:

| Variable                    | Effect                                 |
| --------------------------- | -------------------------------------- |
| `DEPLOY_STAGING_ENABLED`    | `true` lets pushes to `staging` deploy |
| `DEPLOY_PRODUCTION_ENABLED` | `true` lets pushes to `main` deploy    |

## 5. What a deployment does

1. Runs the full CI suite again on the merged commit.
2. Exchanges a GitHub token for temporary AWS credentials.
3. Builds and pushes an image tagged with the environment and commit.
4. Registers a new task definition and updates the service. New tasks must pass health checks before old ones stop.
5. Asks the live site which commit it is running and fails if it is not the new one.

## Rolling back

**Automatic.** The circuit breaker returns the service to its last working version if new tasks do not become healthy. The workflow then fails at step 5, because the live commit is the old one.

**Manual**, when a version is healthy but wrong:

```bash
aws ecs list-task-definitions --family-prefix ecs-website-production --sort DESC --max-items 5
aws ecs update-service --cluster <ECS_CLUSTER> --service <ECS_SERVICE> --task-definition ecs-website-production:<REVISION>
```

Then revert the change through a normal pull request, or the next deployment will bring it back.

## Watching it

- **Logs:** the environment's CloudWatch log group. The app logs failed GitHub and email calls, without visitors' details.
- **Suggested alarms:** unhealthy hosts above 0 and target 5XX responses on the target group, and CPU above 80% on the service.
- **Version:** `curl https://www.sukhad.online/api/health`
