# CampusConnect – AWS Infrastructure (Terraform)

This directory contains modular, environment-separated Terraform configurations to host the **CampusConnect** static React SPA on **Amazon S3** and **Amazon CloudFront** with **Origin Access Control (OAC)** and **least-privilege IAM policies**.

---

## 1. Architecture Overview

```mermaid
flowchart LR
  User["Student Browser (HTTPS)"] --> CF["Amazon CloudFront Distribution"]
  CF -->|"SigV4 via OAC"| S3["Private Amazon S3 Bucket (dist/)"]
  CF -->|"403 / 404 -> /index.html (200)"| CF
  CF -.->|"Standard Access Logs (Prod Only)"| Logs["Private S3 Logs Bucket (30d Lifecycle)"]
  Deploy["CI/CD or Admin (Least-Privilege IAM Policy)"] -->|"s3 sync"| S3
  Deploy -->|"CreateInvalidation"| CF
```

### Module Design & Dependency Flow
- **`modules/static-site`**: Provisions the private S3 origin bucket (public access blocked, versioning enabled, SSE-S3 `AES256` encryption with bucket key, and lifecycle expiration for noncurrent versions) plus an optional lifecycle-managed access logs bucket.
- **`modules/cloudfront`**: Provisions CloudFront Origin Access Control (OAC), two cache policies (short-TTL SPA shell vs. long-TTL immutable `/assets/*`), the CloudFront distribution (HTTPS redirect, `index.html` root, `403`/`404` SPA fallback to `/index.html` with HTTP `200`), the private S3 bucket policy scoped strictly to `AWS:SourceArn`, and a least-privilege IAM deployment policy for future CI/CD OIDC attachment.
- Placing the `aws_s3_bucket_policy` in `modules/cloudfront` avoids a circular dependency between `static-site` and `cloudfront` while keeping one atomic bucket policy per S3 bucket.

---

## 2. AWS Resources Created (Per Environment)

| Resource | Purpose | Dev | Prod |
| --- | --- | --- | --- |
| `aws_s3_bucket` (site) | Private origin storing Vite `dist/` artifacts | `campusconnect-dev-<account_id>` | `campusconnect-prod-<account_id>` |
| `aws_s3_bucket_public_access_block` | Blocks all public ACLs and policies | Enabled | Enabled |
| `aws_s3_bucket_versioning` | Protects against accidental overwrites | Enabled (14d noncurrent cleanup) | Enabled (30d noncurrent cleanup) |
| `aws_s3_bucket_server_side_encryption_configuration` | `AES256` encryption at rest | Enabled | Enabled |
| `aws_cloudfront_origin_access_control` | SigV4 authentication from CloudFront to S3 | Enabled | Enabled |
| `aws_cloudfront_cache_policy` (x2) | Separates SPA HTML vs. hashed `/assets/*` | Enabled | Enabled |
| `aws_cloudfront_distribution` | Global HTTPS CDN + SPA `403`/`404` fallback | `PriceClass_100` | `PriceClass_100` |
| `aws_s3_bucket_policy` | Allows only distribution `AWS:SourceArn` + enforces TLS | Enabled | Enabled |
| `aws_s3_bucket` (logs) | Stores CloudFront standard access logs | Disabled (cost savings) | Enabled (30d expiration) |
| `aws_iam_policy` | Least-privilege deploy policy (`s3:PutObject`, `s3:DeleteObject`, `s3:ListBucket`, `cloudfront:CreateInvalidation`) | Created | Created |
| `aws_iam_openid_connect_provider` + `aws_iam_role` (`modules/github-oidc`) | GitHub Actions OIDC trust & deploy role (created only when `enable_github_oidc = true`) | Optional (`false` by default) | Optional (`false` by default) |

---

## 3. Prerequisites & Terraform Setup

1. Install **Terraform `>= 1.9.0, < 2.0.0`** and **AWS CLI v2**.
2. Configure AWS credentials locally using an authorized IAM profile or SSO session (never commit AWS keys or credentials into this repository):
   ```bash
   aws configure sso
   # or export AWS_PROFILE=your-profile
   ```
3. Build the React frontend production bundle first:
   ```bash
   npm ci
   npm run build
   ```

### Remote State Architecture Plan (Future CI/CD)
Each environment (`environments/dev` and `environments/prod`) maintains its own independent Terraform state (`environments/dev/terraform.tfstate` and `environments/prod/terraform.tfstate`).
- For team or GitHub Actions CI/CD usage, create a dedicated encrypted S3 state bucket first, then uncomment the `backend "s3"` block in `environments/dev/main.tf` and `environments/prod/main.tf` (configured with `encrypt = true` and `use_lockfile = true`).
- Never commit `*.tfstate`, `*.tfstate.*`, or `.terraform/` directories (excluded in root `.gitignore`).

---

## 4. Initialization, Planning, and Deployment

Run commands inside the target environment directory (`infrastructure/environments/dev` or `infrastructure/environments/prod`).

### Step 1: Initialize
```bash
cd infrastructure/environments/dev
terraform init
```

### Step 2: Format & Validate
```bash
terraform fmt -check -recursive ../..
terraform validate
```

### Step 3: Plan (Review Changes Before Applying)
```bash
terraform plan -out=tfplan
```

### Step 4: Apply Infrastructure (Only After Plan Review)
```bash
terraform apply tfplan
```

### Step 5: Upload React `dist/` Build & Invalidate CloudFront
```bash
# Retrieve outputs from the environment directory
BUCKET_NAME=$(terraform output -raw s3_bucket_name)
DIST_ID=$(terraform output -raw cloudfront_distribution_id)

# Sync static files from repository root dist/
aws s3 sync ../../../dist "s3://${BUCKET_NAME}" --delete

# Invalidate cached HTML entrypoints
aws cloudfront create-invalidation --distribution-id "${DIST_ID}" --paths "/index.html" "/"
```

---

## 5. Destruction & Cleanup

To avoid ongoing charges when testing is complete, empty any versioned S3 objects and destroy the environment:

```bash
# In environments/dev (force_destroy = true allows Terraform to delete objects automatically)
cd infrastructure/environments/dev
terraform destroy
```

> **Note for `prod`:** `force_destroy` is set to `false` in `environments/prod/terraform.tfvars` to protect production assets. Before running `terraform destroy` in `prod`, manually empty the site bucket and logs bucket (including object versions) in the AWS Console or CLI.

---

## 6. Security Considerations

- **No Public S3 Access:** Both `site` and `logs` buckets enable all four `aws_s3_bucket_public_access_block` flags and disable static S3 website hosting.
- **Origin Access Control (OAC):** S3 reads are restricted exclusively to the environment's specific CloudFront distribution ARN via `AWS:SourceArn`.
- **TLS Enforcement:** CloudFront redirects all HTTP requests to HTTPS (`redirect-to-https`), and the S3 bucket policy explicitly denies non-TLS (`aws:SecureTransport = false`) requests.
- **Least-Privilege IAM & Zero Secrets:** No IAM users or static access keys are created. A scoped `aws_iam_policy` is exported (`deploy_iam_policy_arn`) for passwordless OIDC role attachment in Phase 3.

---

## 7. Cost Considerations

This serverless static architecture avoids costly always-on compute or networking resources:
- **Zero EC2 instances, NAT Gateways, Application Load Balancers, or RDS databases.**
- **CloudFront Free Tier & PriceClass_100:** Uses `PriceClass_100` (North America & Europe edge locations) to keep edge bandwidth costs minimal.
- **S3 Lifecycle Rules:** Noncurrent object versions expire automatically (`14` days in `dev`, `30` days in `prod`), and CloudFront access logging is disabled in `dev` and auto-expires after `30` days in `prod`.
- **Estimated Idle Cost:** Near `$0/month` within AWS Free Tier limits, scaling strictly with storage (GB) and outbound CDN data transfer. Remember to run `terraform destroy` on unused test environments.

---

## 8. GitHub Actions OIDC Integration (Phase 3)

- The `modules/github-oidc` module provisions an `aws_iam_openid_connect_provider` (optional per account via `create_oidc_provider`) and an environment-specific `aws_iam_role` restricted by `token.actions.githubusercontent.com:aud = "sts.amazonaws.com"` and `token.actions.githubusercontent.com:sub = "repo:<owner>/<repo>:environment:<env>"`.
- Both `dev` and `prod` set `enable_github_oidc = false` by default so no IAM OIDC resources are created until you explicitly supply `github_repository = "<owner>/<repo>"` and set `enable_github_oidc = true`.
- See the root [README.md](../README.md) for GitHub Environment setup, required repository variables, manual approval gates, rollback, and troubleshooting steps.

