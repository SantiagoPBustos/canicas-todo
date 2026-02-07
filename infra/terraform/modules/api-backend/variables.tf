variable "project_name" {
  description = "Project name"
  type        = string
}

variable "lambda_zip_path" {
  description = "Path to Lambda deployment package"
  type        = string
  default     = "lambda.zip"
}

variable "common_tags" {
  description = "Common tags"
  type        = map(string)
  default     = {}
}
