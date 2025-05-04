import { DynamicModule } from '@nestjs/common';
import { NodeHttpHandler } from '@smithy/node-http-handler';

export type AwsConfig = {
  apiVersion: string;
  endpoint?: string;
  requestHandler: NodeHttpHandler;
  region: string;
};

export type AwsModuleAsyncOptions = {
  useFactory?: (config: any) => { region: any; awsEndpoint: any };
  imports?: DynamicModule[];
  inject?: any[];
  global?: boolean;
  awsRegion?: string;
  awsEndpoint?: string;
};