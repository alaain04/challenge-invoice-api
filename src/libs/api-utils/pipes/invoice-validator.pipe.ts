import { ArgumentMetadata, Injectable, PipeTransform } from '@nestjs/common';

@Injectable()
export class FileSizeValidationPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    const sizeInMb = 1024 * 1024 * 10; // 10 MB
    return value.size < sizeInMb;
  }
}