variable "project_name" {
  description = "Project identifier used for naming CloudFront and IAM resources."
  type        = string
}

variable "environment" {
  description = "Deployment environment name (e.g., dev, prod)."
  type        = string
}

variable "s3_bucket_id" {
  description = "ID (name) of the private S3 static site bucket."
  type        = string
}

variable "s3_bucket_arn" {
  description = "ARN of the private S3 static site bucket."
  type        = string
}

variable "s3_bucket_regional_domain_name" {
  description = "Regional REST domain name of the S3 origin bucket."
  type        = string
}

variable "price_class" {
  description = "CloudFront price class controlling edge location footprint and cost."
  type        = string
  default     = "PriceClass_100"

  validation {
    condition     = contains(["PriceClass_100", "PriceClass_200", "PriceClass_All"], var.price_class)
    error_message = "price_class must be one of PriceClass_100, PriceClass_200, or PriceClass_All."
  }
}

variable "enable_access_logging" {
  description = "Whether to enable CloudFront standard access logging to the logs S3 bucket."
  type        = bool
  default     = false
}

variable "logs_bucket_domain_name" {
  description = "Domain name of the S3 bucket receiving CloudFront access logs."
  type        = string
  default     = null
}

variable "api_origin_domain_name" {
  description = "Optional HTTPS domain name of the API Gateway HTTP API origin for /api/* routing."
  type        = string
  default     = null
}

variable "tags" {
  description = "Resource tags applied to CloudFront and IAM resources."
  type        = map(string)
  default     = {}
}
