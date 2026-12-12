variable "bucket_name" {
  description = "Globally unique name for the private S3 static site bucket."
  type        = string
}

variable "force_destroy" {
  description = "Allow Terraform destroy to delete non-empty buckets (recommended true for dev, false for prod)."
  type        = bool
  default     = false
}

variable "noncurrent_version_expiration_days" {
  description = "Number of days to retain noncurrent S3 object versions before expiration to control storage costs."
  type        = number
  default     = 30
}

variable "enable_access_logging" {
  description = "Whether to provision a dedicated private S3 bucket with lifecycle expiration for CloudFront access logs."
  type        = bool
  default     = false
}

variable "log_retention_days" {
  description = "Number of days to retain CloudFront access logs before automatic expiration."
  type        = number
  default     = 30
}

variable "tags" {
  description = "Resource tags applied to all S3 resources."
  type        = map(string)
  default     = {}
}
