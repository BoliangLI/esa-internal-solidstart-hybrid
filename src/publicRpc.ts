// SolidStart exposes withOptions on the client proxy. SSR calls the function directly.
export function publicRpc<Args extends unknown[], Result>(
  fn: ((...args: Args) => Promise<Result>) & {
    withOptions?: (options: RequestInit) => (...args: Args) => Promise<Result>;
  }
) {
  return fn.withOptions?.({ credentials: 'same-origin' }) ?? fn;
}
