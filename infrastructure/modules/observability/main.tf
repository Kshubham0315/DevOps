terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }
}

locals {
  function_name = "${var.project_name}-${var.environment}-observability-api"
  cache_bucket  = "${var.project_name}-${var.environment}-obs-cache-${var.aws_account_id}"
}

# ------------------------------------------------------------------------------
# Private S3 Cache Bucket for Cost Explorer Responses (Minimizes $0.01/call fees)
# ------------------------------------------------------------------------------
resource "aws_s3_bucket" "obs_cache" {
  bucket        = local.cache_bucket
  force_destroy = true

  tags = merge(var.tags, {
    Name = local.cache_bucket
    Role = "observability-cost-cache"
  })
}

resource "aws_s3_bucket_public_access_block" "obs_cache" {
  bucket = aws_s3_bucket.obs_cache.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_server_side_encryption_configuration" "obs_cache" {
  bucket = aws_s3_bucket.obs_cache.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
    bucket_key_enabled = true
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "obs_cache" {
  bucket = aws_s3_bucket.obs_cache.id

  rule {
    id     = "expire-cost-cache"
    status = "Enabled"

    filter {
      prefix = "cost-cache/"
    }

    expiration {
      days = 7
    }
  }
}

# ------------------------------------------------------------------------------
# CloudWatch Log Group for Observability Lambda
# ------------------------------------------------------------------------------
resource "aws_cloudwatch_log_group" "api" {
  name              = "/aws/lambda/${local.function_name}"
  retention_in_days = 14

  tags = var.tags
}

# ------------------------------------------------------------------------------
# Least-Privilege IAM Role for Observability Lambda
# ------------------------------------------------------------------------------
data "aws_iam_policy_document" "lambda_assume" {
  statement {
    effect  = "Allow"
    actions = ["sts:AssumeRole"]

    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "lambda" {
  name               = "${local.function_name}-role"
  assume_role_policy = data.aws_iam_policy_document.lambda_assume.json

  tags = var.tags
}

data "aws_iam_policy_document" "lambda_permissions" {
  statement {
    sid    = "AllowLambdaLogs"
    effect = "Allow"
    actions = [
      "logs:CreateLogStream",
      "logs:PutLogEvents",
    ]
    resources = ["${aws_cloudwatch_log_group.api.arn}:*"]
  }

  statement {
    sid    = "AllowSiteBucketReadAndPosture"
    effect = "Allow"
    actions = [
      "s3:ListBucket",
      "s3:GetBucketVersioning",
      "s3:GetEncryptionConfiguration",
      "s3:GetBucketPublicAccessBlock",
    ]
    resources = [var.site_bucket_arn]
  }

  dynamic "statement" {
    for_each = var.logs_bucket_arn != null ? [var.logs_bucket_arn] : []
    content {
      sid    = "AllowLogsBucketRead"
      effect = "Allow"
      actions = [
        "s3:ListBucket",
        "s3:GetObject",
      ]
      resources = [
        statement.value,
        "${statement.value}/*",
      ]
    }
  }

  statement {
    sid    = "AllowCostCacheBucket"
    effect = "Allow"
    actions = [
      "s3:ListBucket",
      "s3:GetObject",
      "s3:PutObject",
    ]
    resources = [
      aws_s3_bucket.obs_cache.arn,
      "${aws_s3_bucket.obs_cache.arn}/*",
    ]
  }

  statement {
    sid    = "AllowCloudFrontDistributionRead"
    effect = "Allow"
    actions = [
      "cloudfront:GetDistribution",
    ]
    resources = [var.cloudfront_distribution_arn]
  }

  statement {
    sid    = "AllowCloudWatchRead"
    effect = "Allow"
    actions = [
      "cloudwatch:GetMetricData",
      "cloudwatch:GetMetricStatistics",
      "cloudwatch:DescribeAlarms",
    ]
    resources = ["*"]
  }

  statement {
    sid    = "AllowCostExplorerAndBudgetsRead"
    effect = "Allow"
    actions = [
      "ce:GetCostAndUsage",
      "budgets:ViewBudget",
    ]
    resources = ["*"]
  }
}

resource "aws_iam_role_policy" "lambda" {
  name   = "${local.function_name}-policy"
  role   = aws_iam_role.lambda.id
  policy = data.aws_iam_policy_document.lambda_permissions.json
}

# ------------------------------------------------------------------------------
# Observability & Budget Lambda Function
# ------------------------------------------------------------------------------
resource "aws_lambda_function" "api" {
  function_name    = local.function_name
  role             = aws_iam_role.lambda.arn
  handler          = "index.handler"
  runtime          = "nodejs22.x"
  filename         = var.lambda_zip_path
  source_code_hash = filebase64sha256(var.lambda_zip_path)
  memory_size      = 256
  timeout          = 15

  environment {
    variables = {
      PROJECT_NAME               = var.project_name
      ENVIRONMENT                = var.environment
      AWS_ACCOUNT_ID             = var.aws_account_id
      SITE_BUCKET_NAME           = var.site_bucket_id
      LOGS_BUCKET_NAME           = coalesce(var.logs_bucket_id, "")
      OBS_CACHE_BUCKET_NAME      = aws_s3_bucket.obs_cache.id
      CLOUDFRONT_DISTRIBUTION_ID = var.cloudfront_distribution_id
      CLOUDFRONT_DOMAIN          = var.cloudfront_domain_name
      ADMIN_ACCESS_TOKEN         = var.admin_access_token
    }
  }

  depends_on = [
    aws_cloudwatch_log_group.api,
    aws_iam_role_policy.lambda,
  ]

  tags = var.tags
}

# ------------------------------------------------------------------------------
# API Gateway HTTP API Integration & Routes (/api/*)
# ------------------------------------------------------------------------------
resource "aws_apigatewayv2_integration" "lambda" {
  api_id                 = var.api_id
  integration_type       = "AWS_PROXY"
  integration_uri        = aws_lambda_function.api.invoke_arn
  payload_format_version = "2.0"
}

resource "aws_apigatewayv2_route" "api_proxy" {
  api_id    = var.api_id
  route_key = "ANY /api/{proxy+}"
  target    = "integrations/${aws_apigatewayv2_integration.lambda.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = var.api_id
  name        = "$default"
  auto_deploy = true

  tags = var.tags
}

resource "aws_lambda_permission" "apigw" {
  statement_id  = "AllowExecutionFromAPIGateway"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.api.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${var.api_execution_arn}/*/*"
}

# ------------------------------------------------------------------------------
# CloudWatch Alarms (CloudFront 5xx/4xx & Lambda Errors)
# ------------------------------------------------------------------------------
resource "aws_cloudwatch_metric_alarm" "cf_5xx" {
  alarm_name          = "${var.project_name}-${var.environment}-cloudfront-5xx-high"
  alarm_description   = "Triggers when CloudFront 5xx error rate exceeds 1% over 5 minutes."
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "5xxErrorRate"
  namespace           = "AWS/CloudFront"
  period              = 300
  statistic           = "Average"
  threshold           = 1
  treat_missing_data  = "notBreaching"

  dimensions = {
    DistributionId = var.cloudfront_distribution_id
    Region         = "Global"
  }

  tags = var.tags
}

resource "aws_cloudwatch_metric_alarm" "cf_4xx" {
  alarm_name          = "${var.project_name}-${var.environment}-cloudfront-4xx-high"
  alarm_description   = "Triggers when CloudFront 4xx error rate exceeds 10% over 5 minutes."
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 2
  metric_name         = "4xxErrorRate"
  namespace           = "AWS/CloudFront"
  period              = 300
  statistic           = "Average"
  threshold           = 10
  treat_missing_data  = "notBreaching"

  dimensions = {
    DistributionId = var.cloudfront_distribution_id
    Region         = "Global"
  }

  tags = var.tags
}

resource "aws_cloudwatch_metric_alarm" "lambda_errors" {
  alarm_name          = "${var.project_name}-${var.environment}-observability-lambda-errors"
  alarm_description   = "Triggers when the observability Lambda function reports invocation errors."
  comparison_operator = "GreaterThanThreshold"
  evaluation_periods  = 1
  metric_name         = "Errors"
  namespace           = "AWS/Lambda"
  period              = 300
  statistic           = "Sum"
  threshold           = 0
  treat_missing_data  = "notBreaching"

  dimensions = {
    FunctionName = aws_lambda_function.api.function_name
  }

  tags = var.tags
}

# ------------------------------------------------------------------------------
# AWS Monthly Cost Budget
# ------------------------------------------------------------------------------
resource "aws_budgets_budget" "monthly" {
  name         = "${var.project_name}-${var.environment}-monthly-budget"
  budget_type  = "COST"
  limit_amount = tostring(var.monthly_budget_usd)
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  dynamic "notification" {
    for_each = length(var.budget_alert_emails) > 0 ? [80] : []
    content {
      comparison_operator        = "GREATER_THAN"
      threshold                  = notification.value
      threshold_type             = "PERCENTAGE"
      notification_type          = "ACTUAL"
      subscriber_email_addresses = var.budget_alert_emails
    }
  }

  dynamic "notification" {
    for_each = length(var.budget_alert_emails) > 0 ? [100] : []
    content {
      comparison_operator        = "GREATER_THAN"
      threshold                  = notification.value
      threshold_type             = "PERCENTAGE"
      notification_type          = "FORECASTED"
      subscriber_email_addresses = var.budget_alert_emails
    }
  }
}
