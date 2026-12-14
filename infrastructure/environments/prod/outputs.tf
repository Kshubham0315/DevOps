output "s3_bucket_name" {
  description = "Production S3 static site bucket name."
  value       = module.static_site.bucket_id
}

output "s3_bucket_arn" {
  description = "Production S3 static site bucket ARN."
  value       = module.static_site.bucket_arn
}

output "logs_bucket_name" {
  description = "Production CloudFront access logs S3 bucket name."
  value       = module.static_site.logs_bucket_id
}

output "cloudfront_distribution_id" {
  description = "Production CloudFront distribution ID."
  value       = module.cloudfront.distribution_id
}

output "cloudfront_domain_name" {
  description = "Production CloudFront HTTPS endpoint."
  value       = module.cloudfront.distribution_domain_name
}

output "deploy_iam_policy_arn" {
  description = "ARN of the least-privilege IAM deployment policy for prod."
  value       = module.cloudfront.deploy_iam_policy_arn
}

output "github_deploy_role_arn" {
  description = "IAM Role ARN for GitHub Actions OIDC deployment (null until enable_github_oidc = true)."
  value       = var.enable_github_oidc ? module.github_oidc[0].github_deploy_role_arn : null
}

output "observability_api_endpoint" {
  description = "Direct API Gateway HTTP API endpoint for observability and budget endpoints."
  value       = aws_apigatewayv2_api.observability.api_endpoint
}

output "observability_lambda_name" {
  description = "Name of the observability and budget Lambda function."
  value       = module.observability.lambda_function_name
}

output "aws_budget_name" {
  description = "AWS Budget name for production cost tracking."
  value       = module.observability.budget_name
}
