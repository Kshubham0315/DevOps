output "oidc_provider_arn" {
  description = "ARN of the AWS IAM GitHub OIDC provider used by this environment."
  value       = local.oidc_provider_arn
}

output "github_deploy_role_arn" {
  description = "ARN of the IAM role to set as AWS_DEPLOY_ROLE_ARN in the GitHub Environment."
  value       = aws_iam_role.github_deploy.arn
}

output "allowed_oidc_subjects" {
  description = "Exact OIDC subject claims permitted by the IAM role trust policy."
  value       = local.allowed_subjects
}
