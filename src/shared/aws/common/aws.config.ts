import { Environment, getEnvironment } from '@libs/env';
import { Logger } from '@nestjs/common';
import { NodeHttpHandler } from '@smithy/node-http-handler';
import { Agent as Http } from 'http';
import { Agent as Https } from 'https';
import { AwsConfig } from './aws.types';
import { MissingAwsRegionConfigurationError } from './errors/missing-aws-region-configuration.error';

const AgentsMap = {
  [Environment.DEV]: Http,
  [Environment.STAGING]: Https,
  [Environment.PROD]: Https,
  [Environment.TEST]: Http,
} as const;

export const awsConfiguration = (awsRegion: string, awsEndpoint: string): AwsConfig => {
  const region = awsRegion ?? process.env.AWS_REGION;
  const endpoint = awsEndpoint ?? process.env.AWS_ENDPOINT;
  const env = getEnvironment();

  if (env === Environment.DEV && !region) {
    throw new MissingAwsRegionConfigurationError();
  }

  if (env === Environment.DEV && !endpoint) {
    Logger.warn('AWS_ENDPOINT not set');
  }

  const agentOptions = { keepAlive: true };
  const agent = new AgentsMap[env](agentOptions);

  return {
    apiVersion: '2012-11-05',
    endpoint,
    requestHandler: new NodeHttpHandler({
      ...(agent instanceof Http ? { httpAgent: agent } : { httpsAgent: agent }),
    }),
    region,
  };
};
