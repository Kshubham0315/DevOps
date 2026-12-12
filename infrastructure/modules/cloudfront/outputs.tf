output "distribution_id" {
  description = "ID of the CloudFront distribution."
  value       = aws_cloudfront_distribution.this.id
}

output "distribution_arn" {
  description = "ARN of the CloudFront distribution."
  value       = aws_cloudfront_distribution.this.arn
}

output "distribution_domain_name" {
  description = "Public HTTPS domain name assigned to the CloudFront distribution."
  value       = aws_cloudfront_distribution.this.domain_name
}

output "origin_access_control_id" {
  description = "ID of the CloudFront Origin Access Control."
  value       = aws_cloudfront_origin_access_control.this.id
}

output "deploy_iam_policy_arn" {
  description = "ARN of the least-privilege IAM deployment policy for future CI/CD OIDC role attachment."
  value       = aws_iam_policy.ci_deploy.arn
}
