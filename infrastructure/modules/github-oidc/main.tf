terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

# ------------------------------------------------------------------------------
# GitHub Actions OIDC Identity Provider (One Per AWS Account)
# Set create_oidc_provider = false and pass existing_oidc_provider_arn if the
# GitHub OIDC provider already exists in the target AWS account.
# ------------------------------------------------------------------------------
resource "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 1 : 0

  url             = "https://token.actions.githubusercontent.com"
  client_id_list  = ["sts.amazonaws.com"]
  thumbprint_list = var.github_oidc_thumbprints

  tags = merge(var.tags, {
    Name = "${var.project_name}-github-oidc-provider"
  })
}

locals {
  oidc_provider_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : var.existing_oidc_provider_arn

  repo_parts = split("/", var.github_repository)
  repo_with_ids = (
    var.github_owner_id != null && var.github_repository_id != null
    ? "${local.repo_parts[0]}@${var.github_owner_id}/${local.repo_parts[1]}@${var.github_repository_id}"
    : null
  )

  # GitHub Actions emits `repo:<owner>/<repo>:environment:<env>` (or with `@<id>`
  # suffixes when uniqueness IDs are enabled) when a job targets a GitHub Environment.
  allowed_subjects = distinct(compact([
    "repo:${var.github_repository}:environment:${var.environment}",
    local.repo_with_ids != null ? "repo:${local.repo_with_ids}:environment:${var.environment}" : "",
    var.allow_branch_subject ? "repo:${var.github_repository}:ref:refs/heads/${var.allowed_branch}" : "",
    var.allow_branch_subject && local.repo_with_ids != null ? "repo:${local.repo_with_ids}:ref:refs/heads/${var.allowed_branch}" : "",
  ]))
}

# ------------------------------------------------------------------------------
# Least-Privilege IAM Role Assumed by GitHub Actions via Web Identity (OIDC)
# ------------------------------------------------------------------------------
data "aws_iam_policy_document" "github_assume_role" {
  statement {
    sid     = "AllowGitHubActionsOIDC"
    effect  = "Allow"
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = local.allowed_subjects
    }
  }
}

resource "aws_iam_role" "github_deploy" {
  name                 = "${var.project_name}-${var.environment}-github-deploy-role"
  description          = "Assumed via GitHub OIDC by ${var.github_repository} (${var.environment}) to deploy static assets."
  assume_role_policy   = data.aws_iam_policy_document.github_assume_role.json
  max_session_duration = 3600

  tags = merge(var.tags, {
    Name = "${var.project_name}-${var.environment}-github-deploy-role"
  })
}

resource "aws_iam_role_policy_attachment" "deploy_policy" {
  role       = aws_iam_role.github_deploy.name
  policy_arn = var.deploy_iam_policy_arn
}

# Optional read-only state bucket permission if workflow reads Terraform outputs directly
data "aws_iam_policy_document" "tf_state_read" {
  count = var.tf_state_bucket_arn != null && var.tf_state_key != null ? 1 : 0

  statement {
    sid     = "AllowListTerraformStateBucket"
    effect  = "Allow"
    actions = ["s3:ListBucket"]

    resources = [var.tf_state_bucket_arn]

    condition {
      test     = "StringEquals"
      variable = "s3:prefix"
      values   = [var.tf_state_key]
    }
  }

  statement {
    sid     = "AllowReadEnvironmentStateFile"
    effect  = "Allow"
    actions = ["s3:GetObject"]

    resources = ["${var.tf_state_bucket_arn}/${var.tf_state_key}"]
  }
}

resource "aws_iam_role_policy" "tf_state_read" {
  count = var.tf_state_bucket_arn != null && var.tf_state_key != null ? 1 : 0

  name   = "${var.project_name}-${var.environment}-tfstate-read"
  role   = aws_iam_role.github_deploy.id
  policy = data.aws_iam_policy_document.tf_state_read[0].json
}
