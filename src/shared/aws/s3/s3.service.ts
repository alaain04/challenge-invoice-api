import { FileData, FileService } from '@api/invoice/domain/interfaces/file.service';
import {
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { Injectable } from '@nestjs/common';

@Injectable()
export class S3Service implements FileService {
  constructor(private readonly s3Client: S3Client) { }

  async save(data: FileData): Promise<string> {
    const { bucket, name, extension, file } = data;

    const key = `${name}.${extension}`;
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file,
      }),
    );
    return key;
  }
}
