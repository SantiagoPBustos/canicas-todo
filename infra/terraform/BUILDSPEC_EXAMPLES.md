# Ejemplos de Buildspec

## Backend (Lambda/API)

### Python + Lambda

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      python: 3.11
    commands:
      - echo Installing dependencies...
      - pip install --upgrade pip
  
  pre_build:
    commands:
      - echo Pre-build phase...
      - pip install -r requirements.txt -t .
      - pip install pytest pytest-cov
  
  build:
    commands:
      - echo Build started on `date`
      - echo Running tests...
      - python -m pytest tests/ -v --cov=src
      - echo Packaging Lambda function...
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  exclude-paths:
    - tests/**
    - .git/**
    - .pytest_cache/**

cache:
  paths:
    - '/root/.cache/pip/**/*'
```

### Node.js + Lambda

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  
  build:
    commands:
      - echo Build started on `date`
      - echo Running tests...
      - npm test
      - echo Running linter...
      - npm run lint
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  exclude-paths:
    - node_modules/**
    - tests/**
    - .git/**

cache:
  paths:
    - 'node_modules/**/*'
```

## Frontend (S3 + CloudFront)

### React

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  
  build:
    commands:
      - echo Build started on `date`
      - echo Building React app...
      - npm run build
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  base-directory: build

cache:
  paths:
    - 'node_modules/**/*'
```

### Vue.js

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  
  build:
    commands:
      - echo Build started on `date`
      - echo Building Vue app...
      - npm run build
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  base-directory: dist

cache:
  paths:
    - 'node_modules/**/*'
```

### Angular

```yaml
version: 0.2

phases:
  install:
    runtime-versions:
      nodejs: 18
  
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  
  build:
    commands:
      - echo Build started on `date`
      - echo Building Angular app...
      - npm run build -- --configuration production
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  base-directory: dist

cache:
  paths:
    - 'node_modules/**/*'
```

## Con Docker

### Backend con Docker

```yaml
version: 0.2

phases:
  pre_build:
    commands:
      - echo Logging in to Amazon ECR...
      - aws ecr get-login-password --region $AWS_DEFAULT_REGION | docker login --username AWS --password-stdin $AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com
      - REPOSITORY_URI=$AWS_ACCOUNT_ID.dkr.ecr.$AWS_DEFAULT_REGION.amazonaws.com/my-app
      - COMMIT_HASH=$(echo $CODEBUILD_RESOLVED_SOURCE_VERSION | cut -c 1-7)
      - IMAGE_TAG=${COMMIT_HASH:=latest}
  
  build:
    commands:
      - echo Build started on `date`
      - echo Building the Docker image...
      - docker build -t $REPOSITORY_URI:latest .
      - docker tag $REPOSITORY_URI:latest $REPOSITORY_URI:$IMAGE_TAG
  
  post_build:
    commands:
      - echo Build completed on `date`
      - echo Pushing the Docker images...
      - docker push $REPOSITORY_URI:latest
      - docker push $REPOSITORY_URI:$IMAGE_TAG

artifacts:
  files:
    - '**/*'
```

## Con Variables de Entorno

```yaml
version: 0.2

env:
  variables:
    NODE_ENV: production
  parameter-store:
    DB_PASSWORD: /myapp/db/password
  secrets-manager:
    API_KEY: myapp/api:key

phases:
  install:
    runtime-versions:
      nodejs: 18
  
  pre_build:
    commands:
      - echo Installing dependencies...
      - npm ci
  
  build:
    commands:
      - echo Build started on `date`
      - npm run build
  
  post_build:
    commands:
      - echo Build completed on `date`

artifacts:
  files:
    - '**/*'
  base-directory: dist
```
