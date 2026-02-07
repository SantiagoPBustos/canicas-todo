variable "bucket_name" {
  description = "S3 bucket name"
  type        = string
}

variable "enable_website" {
  description = "Enable S3 website hosting"
  type        = bool
  default     = false
}

variable "common_tags" {
  description = "Common tags"
  type        = map(string)
  default     = {}
}
