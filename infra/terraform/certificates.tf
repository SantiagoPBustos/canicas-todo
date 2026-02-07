# Request SSL certificate for CloudFront (must be in us-east-1)
resource "aws_acm_certificate" "frontend" {
  count             = var.environment == "prod" ? 1 : 0
  provider          = aws.us_east_1
  domain_name       = "app.${data.aws_ssm_parameter.cloudflare_domain.value}"
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = merge(local.common_tags, {
    Name = "${local.project_name}-frontend-cert"
  })
}

# Cloudflare DNS validation records
resource "cloudflare_record" "cert_validation_frontend" {
  for_each = var.environment == "prod" ? {
    for dvo in aws_acm_certificate.frontend[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  } : {}

  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = each.value.name
  content = each.value.record
  type    = each.value.type
  ttl     = 60
  proxied = false
}

# Wait for certificate validation
resource "aws_acm_certificate_validation" "frontend" {
  count                   = var.environment == "prod" ? 1 : 0
  provider                = aws.us_east_1
  certificate_arn         = aws_acm_certificate.frontend[0].arn
  validation_record_fqdns = [for record in cloudflare_record.cert_validation_frontend : record.hostname]
}

# Request SSL certificate for API Gateway (regional)
resource "aws_acm_certificate" "backend" {
  count             = var.environment == "prod" ? 1 : 0
  domain_name       = "api.${data.aws_ssm_parameter.cloudflare_domain.value}"
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = merge(local.common_tags, {
    Name = "${local.project_name}-backend-cert"
  })
}

# Cloudflare DNS validation records for backend
resource "cloudflare_record" "cert_validation_backend" {
  for_each = var.environment == "prod" ? {
    for dvo in aws_acm_certificate.backend[0].domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  } : {}

  zone_id = data.aws_ssm_parameter.cloudflare_zone_id.value
  name    = each.value.name
  content = each.value.record
  type    = each.value.type
  ttl     = 60
  proxied = false
}

# Wait for certificate validation
resource "aws_acm_certificate_validation" "backend" {
  count                   = var.environment == "prod" ? 1 : 0
  certificate_arn         = aws_acm_certificate.backend[0].arn
  validation_record_fqdns = [for record in cloudflare_record.cert_validation_backend : record.hostname]
}
