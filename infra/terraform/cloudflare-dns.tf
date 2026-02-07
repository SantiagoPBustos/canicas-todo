# Frontend: app.amxops.com → CloudFront
resource "cloudflare_record" "frontend" {
  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = "app"
  content = module.cloudfront.domain_name
  type    = "CNAME"
  proxied = false  # false para usar CloudFront SSL
  ttl     = 1
  comment = "Frontend CloudFront distribution"
}

# Backend API: api.amxops.com → API Gateway
resource "cloudflare_record" "backend" {
  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = "api"
  content = replace(module.api_backend.api_endpoint, "https://", "")
  type    = "CNAME"
  proxied = false  # false para usar API Gateway SSL
  ttl     = 1
  comment = "Backend API Gateway"
}
