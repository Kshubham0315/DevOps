variable "aws_region" {
  description = "AWS region for deploying S3 resources."
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name prefix for naming and tagging resources."
  type        = string
}

variable "environment" {
  description = "Target deployment environment name."
  type        = string
}

variable "force_destroy" {
  description = "Protect production S3 buckets from accidental Terraform destroy when non-empty."
  type        = bool
}

variable "noncurrent_version_expiration_days" {
  description = "Days before noncurrent S3 object versions expire."
  type        = number
}

variable "enable_access_logging" {
  description = "Enable CloudFront standard access logging to a lifecycle-managed S3 bucket."
  type        = bool
}

variable "log_retention_days" {
  description = "Retention days for CloudFront access logs before automatic expiration."
  type        = number
}

variable "price_class" {
  description = "CloudFront distribution price class."
  type        = string
}

variable "enable_github_oidc" {
  description = "Set true only when explicitly approved to provision GitHub Actions OIDC IAM resources."
  type        = bool
  default     = false
}

variable "github_repository" {
  description = "GitHub repository in 'owner/repo' format (required when enable_github_oidc is true)."
  type        = string
  default     = ""
}

variable "github_owner_id" {
  description = "Optional numeric GitHub owner ID for OIDC sub uniqueness IDs."
  type        = string
  default     = null
}

variable "github_repository_id" {
  description = "Optional numeric GitHub repository ID for OIDC sub uniqueness IDs."
  type        = string
  default     = null
}

variable "allowed_branch" {
  description = "Branch permitted for prod deployments."
  type        = string
  default     = "main"
}

variable "create_oidc_provider" {
  description = "Set true if the GitHub OIDC provider does not yet exist in this AWS account."
  type        = bool
  default     = false
}

variable "existing_oidc_provider_arn" {
  description = "Existing GitHub OIDC provider ARN when create_oidc_provider is false."
  type        = string
  default     = ""
}

variable "tf_state_bucket_arn" {
  description = "Optional ARN of remote Terraform state S3 bucket for read-only CI lookup."
  type        = string
  default     = null
}

variable "admin_access_token" {
  description = "Bearer token required by the /api/budget admin endpoint."
  type        = string
  sensitive   = true
}

variable "monthly_budget_usd" {
  description = "Monthly AWS cost budget threshold in USD."
  type        = number
  default     = 5
}

variable "budget_alert_emails" {
  description = "Optional email addresses notified when AWS budget thresholds are exceeded."
  type        = list(string)
  default     = []
}
