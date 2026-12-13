# CampusConnect – Student Opportunity & Career Hub....

A modern, responsive React + Vite single-page application (SPA) built for college students to explore sample internships, demo hackathons, curated official learning resources, student project showcases, and interactive career roadmaps—paired with modular AWS Terraform infrastructure and passwordless GitHub Actions OIDC CI/CD.

## Tech Stack

- **Frontend:** React 19 (JSX), Vite 6, React Router DOM 7, Lucide React, CSS3 Design System
- **Infrastructure:** Terraform (`>= 1.9.0, < 2.0.0`), Amazon S3, Amazon CloudFront + OAC, AWS IAM
- **CI/CD:** GitHub Actions with AWS OIDC (`sts:AssumeRoleWithWebIdentity`, zero long-lived access keys)

## Local Development

```bash
npm install
npm run dev
```

## Production Static Build

```bash
npm run build
```

Generates static assets in `dist/` with no Node.js server runtime required.

---

## CI/CD & AWS OIDC Setup (GitHub Actions)

Workflows are defined in:
- `.github/workflows/deploy-dev.yml` — runs on pushes to `development`
- `.github/workflows/deploy-prod.yml` — runs on pushes to `main` (requires manual approval via GitHub Environment protection)

### 1. Provision AWS Infrastructure & OIDC Roles (When Approved)

1. Review `infrastructure/README.md` and apply your chosen environment (`dev` or `prod`).
2. To create the GitHub OIDC provider and environment IAM deploy roles in Terraform, explicitly enable them in `terraform.tfvars` (never hardcode account IDs or commit secrets):
   - In `infrastructure/environments/dev/terraform.tfvars`:
     ```hcl
     enable_github_oidc   = true
     github_repository    = "<your-github-owner>/<your-repo>"
     create_oidc_provider = true
     ```
   - In `infrastructure/environments/prod/terraform.tfvars` (if deploying to the **same** AWS account, reuse the OIDC provider ARN created by `dev`; if using a **separate** AWS account, set `create_oidc_provider = true`):
     ```hcl
     enable_github_oidc         = true
     github_repository          = "<your-github-owner>/<your-repo>"
     create_oidc_provider       = false
     existing_oidc_provider_arn = "arn:aws:iam::<aws-account-id>:oidc-provider/token.actions.githubusercontent.com"
     ```
3. Capture the Terraform outputs (`github_deploy_role_arn`, `s3_bucket_name`, `cloudfront_distribution_id`) locally without pasting secrets into commits.

### 2. Configure GitHub Environments & Variables

In your GitHub repository, open **Settings → Environments** and create two environments: **`dev`** and **`prod`**.

#### Environment Protection Rules
- **`dev` environment:**
  - Deployment branches: Restrict to `development`
- **`prod` environment:**
  - Enable **Required reviewers** (manual approval gate before any production S3 sync or CloudFront invalidation runs)
  - Deployment branches: Restrict to `main`

#### Environment Variables (Set in Both `dev` and `prod` Environments)

| Variable Name | Required | Example Value | Purpose |
| --- | --- | --- | --- |
| `AWS_DEPLOY_ROLE_ARN` | Yes | `arn:aws:iam::<account-id>:role/campusconnect-dev-github-deploy-role` | IAM Role ARN assumed via GitHub OIDC |
| `AWS_REGION` | Optional | `us-east-1` | AWS region (defaults to `us-east-1` if omitted) |
| `S3_BUCKET_NAME` | Yes (unless `TF_STATE_BUCKET` is set) | Output of `terraform output -raw s3_bucket_name` | Target private S3 bucket |
| `CLOUDFRONT_DISTRIBUTION_ID` | Yes (unless `TF_STATE_BUCKET` is set) | Output of `terraform output -raw cloudfront_distribution_id` | Target CloudFront distribution |
| `TF_STATE_BUCKET` | Optional | `<your-tfstate-bucket>` | Enables resolving `s3_bucket_name` & `cloudfront_distribution_id` from remote Terraform state outputs |

> **Security Note:** Never add `AWS_ACCESS_KEY_ID` or `AWS_SECRET_ACCESS_KEY` to GitHub Secrets. All authentication uses short-lived OIDC tokens.

### 3. Required AWS Permissions (Least Privilege)

Each environment's OIDC role is attached only to `campusconnect-<env>-deploy-policy`:
- `s3:ListBucket` on `arn:aws:s3:::<env-bucket>`
- `s3:PutObject`, `s3:DeleteObject` on `arn:aws:s3:::<env-bucket>/*`
- `cloudfront:CreateInvalidation`, `cloudfront:GetInvalidation` on that environment's distribution ARN
- *(Optional, only if `tf_state_bucket_arn` is set)* `s3:ListBucket` (prefix-scoped) and `s3:GetObject` on that environment's remote `.tfstate` key

### 4. Deployment Workflow Steps

- **Deploy to Dev:** Push or merge changes to the `development` branch → `build-and-validate` runs `npm ci`, `npm run build`, `terraform fmt -check`, and `terraform validate` → `deploy-dev` assumes the `dev` OIDC role, syncs `dist/` with cache headers (`immutable` for `/assets/*`, `must-revalidate` for HTML), and invalidates CloudFront.
- **Deploy to Prod:** Merge `development` into `main` → `build-and-validate` passes → GitHub pauses at the `prod` Environment **Required reviewers** gate → once approved, `deploy-prod` deploys to the `prod` S3 bucket and invalidates the `prod` CloudFront distribution.

### 5. Rollback & Troubleshooting

- **Rollback Frontend Release:**
  1. In GitHub Actions, re-run the `deploy-prod` (or `deploy-dev`) workflow from the last known-good commit, **or**
  2. Restore prior object versions from the versioned S3 bucket (`aws s3api list-object-versions`) and run `aws cloudfront create-invalidation --distribution-id <DIST_ID> --paths "/index.html" "/"`.
- **Common Errors:**
  - `Not authorized to perform sts:AssumeRoleWithWebIdentity`: Verify `github_repository` (`owner/repo` exact case), `environment` name (`dev` or `prod`), and `token.actions.githubusercontent.com:aud` (`sts.amazonaws.com`) in the IAM trust policy.
  - `Missing GitHub Environment variable AWS_DEPLOY_ROLE_ARN`: Ensure the variable is saved under **Environments → dev / prod** (not only repository-level if overridden) and matches the role ARN.
  - **Remote state `terraform init` failure when `TF_STATE_BUCKET` is set:** Ensure the `backend "s3"` block in `infrastructure/environments/<env>/main.tf` is uncommented and the OIDC role has read access (`tf_state_bucket_arn` set).
  - **Stale site after deploy:** Confirm CloudFront invalidation completed and `index.html` was uploaded with `Cache-Control: public, max-age=0, must-revalidate`.
