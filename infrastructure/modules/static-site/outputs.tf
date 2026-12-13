output "bucket_id" {
  description = "Name (ID) of the S3 static site bucket."
  value       = aws_s3_bucket.site.id
}

output "bucket_arn" {
  description = "ARN of the S3 static site bucket."
  value       = aws_s3_bucket.site.arn
}

output "bucket_regional_domain_name" {
  description = "Regional REST domain name of the S3 static site bucket for CloudFront origin configuration."
  value       = aws_s3_bucket.site.bucket_regional_domain_name
}

output "logs_bucket_id" {
  description = "Name (ID) of the CloudFront access logs bucket, or null when access logging is disabled."
  value       = var.enable_access_logging ? aws_s3_bucket.logs[0].id : null
}

output "logs_bucket_domain_name" {
  description = "Domain name of the CloudFront access logs bucket, or null when access logging is disabled."
  value       = var.enable_access_logging ? aws_s3_bucket.logs[0].bucket_domain_name : null

  depends_on = [
    aws_s3_bucket_ownership_controls.logs,
    aws_s3_bucket_acl.logs,
  ]
}
