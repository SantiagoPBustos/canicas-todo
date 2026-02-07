module "codecommit" {
  source   = "./modules/codecommit"
  for_each = local.repositories

  repository_name = each.value.name
  description     = each.value.description
  common_tags     = each.value.tags
}

module "s3_buckets" {
  source   = "./modules/s3"
  for_each = local.s3_buckets

  bucket_name    = each.value.name
  enable_website = each.value.enable_website
  common_tags    = each.value.tags
}

module "codebuild" {
  source   = "./modules/codebuild"
  for_each = local.build_projects

  project_name         = each.value.name
  description          = each.value.description
  source_type          = each.value.source_type
  source_location      = each.value.source_location
  buildspec            = each.value.buildspec
  compute_type         = each.value.compute_type
  image                = each.value.image
  type                 = each.value.type
  privileged_mode      = each.value.privileged
  artifacts_bucket     = module.s3_buckets["artifacts"].bucket_name
  artifacts_bucket_arn = each.value.artifacts_bucket_arn
  frontend_bucket_arn  = each.key == "frontend" ? module.s3_buckets["frontend"].arn : ""
  lambda_function_arn  = each.key == "backend" ? module.api_backend.lambda_function_arn : ""
  common_tags          = each.value.tags

  depends_on = [module.codecommit, module.s3_buckets]
}

module "codepipeline" {
  source = "./modules/codepipeline"

  pipeline_name       = "${local.project_name}-pipeline"
  artifacts_bucket    = module.s3_buckets["artifacts"].bucket_name
  backend_repo_name   = module.codecommit["backend"].repository_name
  frontend_repo_name  = module.codecommit["frontend"].repository_name
  backend_build_name  = module.codebuild["backend"].project_name
  frontend_build_name = module.codebuild["frontend"].project_name
  common_tags         = local.common_tags

  depends_on = [module.codebuild]
}

module "sns_notifications" {
  source = "./modules/sns"
  count  = length(var.notification_emails) > 0 ? 1 : 0

  topic_name = "${local.project_name}-pipeline-notifications"
  emails     = var.notification_emails
  common_tags = local.common_tags
}

module "api_backend" {
  source = "./modules/api-backend"

  project_name    = local.project_name
  lambda_zip_path = "${path.module}/lambda-placeholder.zip"
  common_tags     = local.common_tags
}

module "cloudfront" {
  source = "./modules/cloudfront"

  origin_domain_name  = module.s3_buckets["frontend"].website_endpoint
  origin_id           = "S3-${local.project_name}-frontend"
  default_root_object = "index.html"
  comment             = "${local.project_name} frontend distribution"
  common_tags         = local.common_tags

  depends_on = [module.s3_buckets]
}
