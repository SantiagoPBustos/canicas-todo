variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Project name"
  type        = string
}

variable "owner" {
  description = "Project owner"
  type        = string
}

variable "environment" {
  description = "Environment (dev, prod)"
  type        = string
  default     = "prod"
}

variable "notification_emails" {
  description = "List of emails for pipeline notifications"
  type        = list(string)
  default     = []
}
