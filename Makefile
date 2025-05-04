.EXPORT_ALL_VARIABLES:

NPM_TOKEN := $(NPM_TOKEN)

build_image:
	@docker buildx build -t dynamic-pricing-api . --build-arg NPM_TOKEN=${NPM_TOKEN} --load

compose_up:
	@docker-compose up -d

compose_down:
	@docker-compose down

aws_dev:
	@aws configure set aws_access_key_id test
	@aws configure set aws_secret_access_key test
	@aws configure set aws_region us-east-1

dev_infra: compose_down
dev_infra: compose_up

dev_services: aws_dev
dev_services:
	@aws --no-cli-pager --endpoint-url=http://localhost:4566 s3api create-bucket --bucket invoices-development
	
	@echo "Development environment is up and running"