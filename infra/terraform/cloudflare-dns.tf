# Frontend: app.amxops.com → CloudFront
resource "cloudflare_record" "frontend" {
  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = "app"
  content = module.cloudfront.domain_name
  type    = "CNAME"
  proxied = false
  ttl     = 1
  comment = "Frontend CloudFront distribution"

  depends_on = [module.cloudfront]
}

# Backend API: api.amxops.com → API Gateway Custom Domain
resource "cloudflare_record" "backend" {
  count   = var.environment == "prod" ? 1 : 0
  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = "api"
  content = module.api_backend.custom_domain_target
  type    = "CNAME"
  proxied = false
  ttl     = 1
  comment = "Backend API Gateway custom domain"

  depends_on = [module.api_backend]
}
