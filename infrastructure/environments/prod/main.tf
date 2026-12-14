terraform {
  required_version = ">= 1.9.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.80"
    }
  }

  # Remote State Architecture Plan (for Phase 3 CI/CD):
  # Uncomment after provisioning a dedicated encrypted state S3 bucket.
  # backend "s3" {
  #   bucket       = "replace-with-campusconnect-tfstate-bucket"
  #   key          = "environments/prod/terraform.tfstate"
  #   region       = "us-east-1"
  #   encrypt      = true
  #   use_lockfile = true
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "Terraform"
    }
  }
}

data "aws_caller_identity" "current" {}

locals {
  bucket_name = "${var.project_name}-${var.environment}-${data.aws_caller_identity.current.account_id}"
  common_tags = {
    Project     = var.project_name
    Environment = var.environment
    ManagedBy   = "Terraform"
  }
}

module "static_site" {
  source = "../../modules/static-site"

  bucket_name                        = local.bucket_name
  force_destroy                      = var.force_destroy
  noncurrent_version_expiration_days = var.noncurrent_version_expiration_days
  enable_access_logging              = var.enable_access_logging
  log_retention_days                 = var.log_retention_days
  tags                               = local.common_tags
}

resource "aws_apigatewayv2_api" "observability" {
  name          = "${var.project_name}-${var.environment}-observability-api"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = ["*"]
    allow_methods = ["GET", "OPTIONS"]
    allow_headers = ["Authorization", "Content-Type"]
    max_age       = 300
  }

  tags = local.common_tags
}

module "cloudfront" {
  source = "../../modules/cloudfront"

  project_name                   = var.project_name
  environment                    = var.environment
  s3_bucket_id                   = module.static_site.bucket_id
  s3_bucket_arn                  = module.static_site.bucket_arn
  s3_bucket_regional_domain_name = module.static_site.bucket_regional_domain_name
  price_class                    = var.price_class
  enable_access_logging          = var.enable_access_logging
  logs_bucket_domain_name        = module.static_site.logs_bucket_domain_name
  api_origin_domain_name         = trimprefix(aws_apigatewayv2_api.observability.api_endpoint, "https://")
  tags                           = local.common_tags
}

module "observability" {
  source = "../../modules/observability"

  project_name                = var.project_name
  environment                 = var.environment
  aws_region                  = var.aws_region
  aws_account_id              = data.aws_caller_identity.current.account_id
  api_id                      = aws_apigatewayv2_api.observability.id
  api_execution_arn           = aws_apigatewayv2_api.observability.execution_arn
  site_bucket_id              = module.static_site.bucket_id
  site_bucket_arn             = module.static_site.bucket_arn
  logs_bucket_id              = module.static_site.logs_bucket_id
  logs_bucket_arn             = var.enable_access_logging ? "arn:aws:s3:::${module.static_site.logs_bucket_id}" : null
  cloudfront_distribution_id  = module.cloudfront.distribution_id
  cloudfront_distribution_arn = module.cloudfront.distribution_arn
  cloudfront_domain_name      = module.cloudfront.distribution_domain_name
  lambda_zip_path             = "${path.module}/../../../api/dist/lambda.zip"
  admin_access_token          = var.admin_access_token
  monthly_budget_usd          = var.monthly_budget_usd
  budget_alert_emails         = var.budget_alert_emails
  tags                        = local.common_tags
}

# Optional GitHub Actions OIDC Role (disabled until explicitly approved).
# Note: Only one GitHub OIDC provider can exist per AWS account; if dev already created
# it in the same account, set create_oidc_provider = false and pass existing_oidc_provider_arn.
module "github_oidc" {
  count  = var.enable_github_oidc ? 1 : 0
  source = "../../modules/github-oidc"

  project_name               = var.project_name
  environment                = var.environment
  github_repository          = var.github_repository
  github_owner_id            = var.github_owner_id
  github_repository_id       = var.github_repository_id
  allowed_branch             = var.allowed_branch
  create_oidc_provider       = var.create_oidc_provider
  existing_oidc_provider_arn = var.existing_oidc_provider_arn
  deploy_iam_policy_arn      = module.cloudfront.deploy_iam_policy_arn
  tf_state_bucket_arn        = var.tf_state_bucket_arn
  tf_state_key               = var.tf_state_bucket_arn != null ? "environments/prod/terraform.tfstate" : null
  tags                       = local.common_tags
}
