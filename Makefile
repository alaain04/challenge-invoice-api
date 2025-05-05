.EXPORT_ALL_VARIABLES:

compose_up:
	@docker-compose up -d

compose_down:
	@docker-compose down

test_e2e:compose_down
test_e2e:
	@docker-compose up -d db
	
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