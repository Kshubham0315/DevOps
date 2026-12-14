variable "project_name" {
  description = "Project prefix for naming and tagging observability resources."
  type        = string
}

variable "environment" {
  description = "Deployment environment name (e.g., dev, prod)."
  type        = string
}

variable "aws_region" {
  description = "AWS region where the S3 site bucket and observability Lambda run."
  type        = string
}

variable "aws_account_id" {
  description = "AWS account ID for IAM scoping and Budgets API queries."
  type        = string
}

variable "api_id" {
  description = "ID of the API Gateway HTTP API routing /api/* traffic."
  type        = string
}

variable "api_execution_arn" {
  description = "Execution ARN of the API Gateway HTTP API."
  type        = string
}

variable "site_bucket_id" {
  description = "Name (ID) of the S3 static site bucket."
  type        = string
}

variable "site_bucket_arn" {
  description = "ARN of the S3 static site bucket."
  type        = string
}

variable "logs_bucket_id" {
  description = "Optional S3 bucket name receiving CloudFront standard access logs."
  type        = string
  default     = null
}

variable "logs_bucket_arn" {
  description = "Optional ARN of the S3 bucket receiving CloudFront standard access logs."
  type        = string
  default     = null
}

variable "cloudfront_distribution_id" {
  description = "CloudFront distribution ID to monitor."
  type        = string
}

variable "cloudfront_distribution_arn" {
  description = "CloudFront distribution ARN to scope IAM permissions."
  type        = string
}

variable "cloudfront_domain_name" {
  description = "CloudFront distribution domain name probed by the health check."
  type        = string
}

variable "lambda_zip_path" {
  description = "Filesystem path to the bundled Lambda deployment zip."
  type        = string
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

variable "tags" {
  description = "Resource tags applied to observability resources."
  type        = map(string)
  default     = {}
}
