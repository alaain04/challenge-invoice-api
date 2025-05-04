import { type DynamicModule, Module } from "@nestjs/common";

import { SQSClient } from "@aws-sdk/client-sqs";
import { AwsModuleAsyncOptions } from '@shared/aws/common/aws.types';
import { awsConfiguration } from "../common/aws.config";
import { SqsService } from "./sqs.service";


@Module({})
export class SqsModule {
  static forRootAsync(options?: AwsModuleAsyncOptions): DynamicModule {
    return {
      global: options?.global,
      module: SqsModule,
      imports: options?.imports,
      providers: [
        {
          provide: SqsService,
          useFactory(): SqsService {
            const { awsRegion, awsEndpoint } = options || {};
            const config = awsConfiguration(awsRegion, awsEndpoint);
            const sqs = new SQSClient(config);

            const service = new SqsService(sqs);

            return service;
          },
        },
      ],
      exports: [SqsService],
    };
  }
}