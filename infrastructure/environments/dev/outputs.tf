output "s3_bucket_name" {
  description = "Development S3 static site bucket name."
  value       = module.static_site.bucket_id
}

output "s3_bucket_arn" {
  description = "Development S3 static site bucket ARN."
  value       = module.static_site.bucket_arn
}

output "cloudfront_distribution_id" {
  description = "Development CloudFront distribution ID."
  value       = module.cloudfront.distribution_id
}

output "cloudfront_domain_name" {
  description = "Development CloudFront HTTPS endpoint."
  value       = module.cloudfront.distribution_domain_name
}

output "deploy_iam_policy_arn" {
  description = "ARN of the least-privilege IAM deployment policy for dev."
  value       = module.cloudfront.deploy_iam_policy_arn
}

output "github_deploy_role_arn" {
  description = "IAM Role ARN for GitHub Actions OIDC deployment (null until enable_github_oidc = true)."
  value       = var.enable_github_oidc ? module.github_oidc[0].github_deploy_role_arn : null
}
