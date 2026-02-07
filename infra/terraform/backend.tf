terraform {
  backend "s3" {
    bucket  = "tasks-3d-terraform-state-356491328040"
    key     = "cicd/terraform.tfstate"
    region  = "us-east-1"
    encrypt = true
  }
}
