# 🎯 3D Task Manager

A modern task management application with a 3D physics-based interface built with React Three.js, deployed on AWS with full CI/CD pipeline.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![AWS](https://img.shields.io/badge/AWS-Cloud-orange.svg)
![React](https://img.shields.io/badge/React-18-blue.svg)
![Three.js](https://img.shields.io/badge/Three.js-3D-green.svg)

## ✨ Features

- 🎮 **Interactive 3D Interface** - Physics-based marble interactions using React Three Fiber
- 📱 **Responsive Design** - Optimized for both desktop and mobile devices
- ☁️ **Serverless Backend** - AWS Lambda + API Gateway + DynamoDB
- 🚀 **Full CI/CD Pipeline** - Automated deployments with AWS CodePipeline
- 🔒 **Secure** - CloudFront OAC, CORS restrictions, IAM roles
- 🌐 **Custom Domain** - SSL certificates with automatic DNS validation
- 🐳 **Docker Support** - Local development environment included

## 🏗️ Architecture

```
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│  CloudFront │─────▶│  S3 Bucket   │      │ API Gateway │
│   (CDN)     │      │  (Frontend)  │      │  (Custom)   │
└─────────────┘      └──────────────┘      └─────────────┘
                                                   │
                                                   ▼
┌─────────────┐      ┌──────────────┐      ┌─────────────┐
│ Cloudflare  │      │ CodePipeline │      │   Lambda    │
│    (DNS)    │      │   (CI/CD)    │      │  (Backend)  │
└─────────────┘      └──────────────┘      └─────────────┘
                                                   │
                                                   ▼
                                            ┌─────────────┐
                                            │  DynamoDB   │
                                            │  (Database) │
                                            └─────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- AWS CLI configured
- Terraform 1.0+
- Node.js 18+ (optional, for local dev without Docker)

### Local Development

```bash
# Clone the repository
git clone <your-repo-url>
cd aws

# Start all services with Docker
docker-compose up

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:3001
# DynamoDB Local: http://localhost:8000
```

### Deploy to AWS

```bash
# 1. Configure AWS credentials
aws configure

# 2. Store Cloudflare API token (if using custom domain)
aws ssm put-parameter \
  --name "/tasks-3d/cloudflare/api_token" \
  --value "your-cloudflare-token" \
  --type SecureString \
  --region us-east-1

# 3. Deploy infrastructure
cd infra/terraform
terraform init
terraform apply -var-file="terraform.tfvars"

# 4. Deploy application code
cd ../..
./deploy-to-codecommit.sh
```

## 📁 Project Structure

```
.
├── frontend/              # React Three.js application
│   ├── src/
│   │   ├── components/   # React components
│   │   ├── api/          # API client
│   │   └── App.jsx       # Main app
│   ├── buildspec.yml     # CodeBuild config
│   └── package.json
│
├── backend/              # Node.js Lambda API
│   ├── src/
│   │   ├── handlers/    # Request handlers
│   │   └── utils/       # Utilities
│   ├── index.js         # Lambda entry point
│   ├── buildspec.yml    # CodeBuild config
│   └── package.json
│
├── infra/terraform/      # Infrastructure as Code
│   ├── modules/         # Reusable modules
│   ├── *.tf            # Terraform configs
│   └── deploy.sh       # Deployment script
│
├── docker-compose.yml   # Local development
└── README.md
```

## 🎮 Usage

### Desktop
- **Hover** over a marble to see the task name
- **Click** to select a task
- Use the form to create new tasks
- Click **✕** to delete a task

### Mobile
- **Tap** a marble to see the task name
- **Tap** again to select
- Use the **▲ Tareas** button to toggle the task list

## 🔧 Configuration

### Environment Variables

**Frontend (.env.example)**
```bash
VITE_API_URL=http://localhost:3001
```

**Backend (local)**
```bash
TABLE_NAME=tasks-3d-tasks
AWS_REGION=us-east-1
NODE_ENV=development
```

### Terraform Variables

Create `terraform.tfvars`:
```hcl
project_name = "tasks-3d"
environment  = "prod"
aws_region   = "us-east-1"
```

## 📚 Documentation

- [Infrastructure Guide](infra/terraform/README.md) - Terraform setup and deployment
- [Backend API](backend/README.md) - API endpoints and local development
- [Security Policy](.github/SECURITY.md) - Security best practices
- [Contributing](.github/CONTRIBUTING.md) - How to contribute

## 🔒 Security

- No hardcoded credentials
- Secrets stored in AWS SSM Parameter Store
- S3 buckets are private (CloudFront OAC only)
- CORS properly configured
- IAM roles follow least privilege

See [SECURITY.md](.github/SECURITY.md) for more details.

## 🤝 Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](.github/CONTRIBUTING.md) first.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [React Three Fiber](https://docs.pmnd.rs/react-three-fiber) - 3D rendering
- [Three.js](https://threejs.org/) - 3D library
- [AWS](https://aws.amazon.com/) - Cloud infrastructure
- [Terraform](https://www.terraform.io/) - Infrastructure as Code

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

Made with ❤️ using React, Three.js, and AWS
