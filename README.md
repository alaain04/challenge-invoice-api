# INVOICE API
### Requirements
1. Node.js LTS
2. AWS CLI [https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html](link)
3. Docker
4. pnpm [https://pnpm.io/installation](link)
   

## Preparing development environment (UNIX based systems)
Ensure you have the latest version of aws-cli to avoid compatibility issues.

- Create mongodb and localstack instances (if it's not already running):

```sh
make dev_infra
```

- Create required services (S3) in localstack: 

```sh
make dev_services
```

## Starting the application
```sh
pnpm start:dev
```

## Running unit tests
```sh
pnpm test:unit
```

## Running integration tests
```sh
pnpm test:integration
```

## Building the application
```sh
pnpm build
```

