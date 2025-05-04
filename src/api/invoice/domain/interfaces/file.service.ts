
export const FILE_SERVICE = Symbol('FILE_SERVICE');

export type FileData = {
  bucket: string;
  name: string;
  extension: string;
  file: Buffer;
};

export interface FileService {
  save(data: FileData): Promise<string>;
}
