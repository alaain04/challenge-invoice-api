import { S3Client } from '@aws-sdk/client-s3';
import { DynamicModule, Module } from '@nestjs/common';
import { AwsModuleAsyncOptions } from '@shared/aws/common/aws.types';
import { S3Service } from '@shared/aws/s3/s3.service';
import { awsConfiguration } from '../common/aws.config';

@Module({})
export class S3Module {
  static forRootAsync(options?: AwsModuleAsyncOptions): DynamicModule {
    return {
      global: options?.global,
      module: S3Module,
      imports: options?.imports,
      providers: [
        {
          provide: S3Client,
          useFactory(): S3Client {
            const { awsRegion, awsEndpoint } = options || {};
            const config = awsConfiguration(awsRegion, awsEndpoint);
            const s3 = new S3Client({ ...config, forcePathStyle: true });

            return s3;
          },
        },
        S3Service,
      ],
      exports: [S3Service, S3Client],
    };
  }
}
