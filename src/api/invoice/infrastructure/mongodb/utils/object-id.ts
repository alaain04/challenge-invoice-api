import { ValidationError } from '@libs/errors';

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

function isValidObjectId(id: string): boolean {
  if (!id) return false;
  if (id.length !== 24) return false;

  return OBJECT_ID_REGEX.test(id);
}

export function toObjectId(id: string): string {
  if (!isValidObjectId(id)) {
    throw new ValidationError({
      id: { format: String(OBJECT_ID_REGEX) },
    });
  }

  return id;
}