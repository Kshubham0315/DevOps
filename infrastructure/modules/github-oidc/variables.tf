variable "project_name" {
  description = "Project prefix for IAM role and OIDC resource naming."
  type        = string
}

variable "environment" {
  description = "Deployment environment name (e.g., dev, prod), matching the GitHub Environment name."
  type        = string
}

variable "github_repository" {
  description = "GitHub repository in 'owner/repo' format allowed to assume the deployment role."
  type        = string

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repository))
    error_message = "github_repository must be specified in 'owner/repo' format (e.g., octocat/campusconnect)."
  }
}

variable "github_owner_id" {
  description = "Optional numeric GitHub owner ID when GitHub OIDC sub includes uniqueness IDs (owner@id/repo@id)."
  type        = string
  default     = null
}

variable "github_repository_id" {
  description = "Optional numeric GitHub repository ID when GitHub OIDC sub includes uniqueness IDs (owner@id/repo@id)."
  type        = string
  default     = null
}

variable "allowed_branch" {
  description = "Git branch name associated with this environment (e.g., development for dev, main for prod)."
  type        = string
}

variable "allow_branch_subject" {
  description = "Whether to also allow the branch ref OIDC subject in addition to the GitHub Environment subject."
  type        = bool
  default     = false
}

variable "create_oidc_provider" {
  description = "Set true to create the GitHub OIDC provider in AWS IAM; set false and provide existing_oidc_provider_arn if it already exists."
  type        = bool
  default     = false
}

variable "existing_oidc_provider_arn" {
  description = "ARN of an existing AWS IAM GitHub OIDC provider when create_oidc_provider is false."
  type        = string
  default     = ""

  validation {
    condition     = var.create_oidc_provider || can(regex("^arn:aws:iam::[0-9]{12}:oidc-provider/token\\.actions\\.githubusercontent\\.com$", var.existing_oidc_provider_arn))
    error_message = "Provide a valid existing_oidc_provider_arn when create_oidc_provider is false."
  }
}

variable "github_oidc_thumbprints" {
  description = "TLS root CA thumbprints for token.actions.githubusercontent.com."
  type        = list(string)
  default = [
    "6938fd4d98bab03faadb97b34396831e3780aea1",
    "1c58a3a8518e8759bf075b76b750d4f2df264fcd",
  ]
}

variable "deploy_iam_policy_arn" {
  description = "ARN of the least-privilege S3 + CloudFront deployment IAM policy."
  type        = string
}

variable "tf_state_bucket_arn" {
  description = "Optional ARN of the Terraform remote state S3 bucket for read-only output lookup in CI."
  type        = string
  default     = null
}

variable "tf_state_key" {
  description = "Optional S3 object key of this environment's Terraform state file."
  type        = string
  default     = null
}

variable "tags" {
  description = "Resource tags applied to IAM OIDC resources."
  type        = map(string)
  default     = {}
}
