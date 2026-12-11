# Lab: production CI/CD pipeline

> About 12 hours, intermediate. A GitHub Actions pipeline you'd trust with a real product: fast checks on pull requests, one image built once and promoted through environments, no long-lived cloud keys. Use `fs-saas` (or any app with tests) as the thing being shipped. The [CI system case study](../../case-studies/ci-system.md) explains what runs underneath.

```mermaid
flowchart TD
  PR[Pull request] --> Check[Lint, test, build, scan]
  Check --> Prev[Preview deployment]
  Check -- merged --> Build[Build one image, tagged by commit]
  Build --> Reg[(Registry)]
  Reg --> Stage[Staging]
  Stage --> Smoke[Smoke tests]
  Smoke --> Ok[A person approves]
  Ok -- same image --> Prod[Production]
```

## Milestones

1. **Pull request workflow.** Lint, type-check, unit tests, build, container image scan (Trivy or similar), and a preview deployment. Cache dependencies (`actions/setup-node` with `cache: npm`, or `actions/cache` keyed on the lockfile hash) and Docker layers.
2. **Build once.** On `main`, build the image a single time and tag it with the commit SHA (`app:3f1dc77`), never `latest`. Generate an SBOM (for example with Syft) and push the image to a registry.
3. **Promote, don't rebuild.** Deploy the same image to staging, run smoke tests against it, wait for a manual approval (a GitHub environment with required reviewers), then deploy the same image to production.
4. **Cloud access with OIDC.** No access keys in secrets. The workflow requests an OIDC token and the cloud provider exchanges it for short-lived credentials scoped to this repository and branch:

   ```yaml
   permissions:
     id-token: write
     contents: read
   steps:
     - uses: aws-actions/configure-aws-credentials@v4
       with:
         role-to-assume: arn:aws:iam::123456789012:role/deploy-staging
         aws-region: ap-south-1
   ```

   The IAM role's trust policy should only accept tokens whose subject matches your repo and the `main` branch or the environment.
5. **Gates.** A failing test or a critical CVE in the image scan blocks the deploy. Demonstrate both with a deliberate failure.
6. **Speed.** Measure the pull-request pipeline; get it under 10 minutes with caching and by running independent jobs in parallel.

## Stretch

- Sign images (cosign) and verify the signature before deploying.
- Automatic rollback when the post-deploy smoke test fails.

## Common mistakes

- Rebuilding the image for production, so what you tested isn't what you ship.
- Long-lived cloud keys in repository secrets.
- Secrets exposed to workflows triggered by pull requests from forks.
- Mutable tags (`latest`) in deployment manifests.

## Prove it

- A pipeline diagram in the README.
- Screenshots or links showing a failing test and a critical CVE each blocking a deploy.

## In the interview

You can now answer "walk me through your CI/CD" with specifics: build once, promote by digest, OIDC instead of keys, and gates that block bad releases.
