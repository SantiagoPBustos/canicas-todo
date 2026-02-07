variable "bucket_name" {
  description = "S3 bucket name"
  type        = string
}

variable "common_tags" {
  description = "Common tags"
  type        = map(string)
  default     = {}
}
