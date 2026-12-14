output "lambda_function_name" {
  description = "Name of the observability and budget Lambda function."
  value       = aws_lambda_function.api.function_name
}

output "lambda_function_arn" {
  description = "ARN of the observability and budget Lambda function."
  value       = aws_lambda_function.api.arn
}

output "obs_cache_bucket_name" {
  description = "Private S3 bucket storing cached Cost Explorer responses."
  value       = aws_s3_bucket.obs_cache.id
}

output "budget_name" {
  description = "AWS Budget name for this environment."
  value       = aws_budgets_budget.monthly.name
}
