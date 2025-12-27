export type Result<TSuccess, TError = string> =
  | { ok: true; value: TSuccess }
  | { ok: false; error: TError };

export const ok = <TSuccess>(value: TSuccess): Result<TSuccess> => ({
  ok: true,
  value,
});

export const fail = <TError>(error: TError): Result<never, TError> => ({
  ok: false,
  error,
});
