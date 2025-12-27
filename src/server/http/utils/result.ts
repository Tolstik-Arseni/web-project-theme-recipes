import { ApiError } from '@/server/http/errors/api-error';
import type { Result } from '@/modules/shared/utils/result';

export function unwrapResult<T>(result: Result<T>, status = 400): T {
  if (!result.ok) {
    throw new ApiError(status, result.error as string);
  }

  return result.value;
}
