import { z } from 'zod';

type BucketConfig = {
  name: string;
};

type ServerConfig = {
  env: string;
  port: number;
};

type DBConfig = {
  uri: string;
};

type QueueConfig = {
  name: string;
};

const bucketConfig = (): BucketConfig => {
  const env = z
    .object({
      BUCKET_NAME: z.string(),
    })
    .parse(process.env);

  return {
    name: env.BUCKET_NAME,
  };
};

const serverConfig = (): ServerConfig => {
  const env = z
    .object({
      NODE_ENV: z.string().default('development'),
      SERVER_PORT: z.coerce.number().default(3000),
    })
    .parse(process.env);

  return {
    env: env.NODE_ENV,
    port: env.SERVER_PORT,
  };
};

const dbConfig = (): DBConfig => {
  const env = z
    .object({
      MONGODB_URI: z.string(),
    })
    .parse(process.env);

  return {
    uri: env.MONGODB_URI,
  };
};

const queueConfig = (): QueueConfig => {
  const env = z
    .object({
      QUEUE_NAME: z.string(),
    })
    .parse(process.env);

  return {
    name: env.QUEUE_NAME,
  };
};

export type AppConfig = {
  server: ServerConfig;
  bucket: BucketConfig;
  db: DBConfig;
  queue: QueueConfig;
};

export const appConfig = (): AppConfig => ({
  server: serverConfig(),
  bucket: bucketConfig(),
  db: dbConfig(),
  queue: queueConfig(),
});
