import { createEffect, createMemo, createSignal } from 'solid-js';

/**
 * Solid 1's `createResource` on Solid 2, for the parts this app uses. Solid 2
 * replaces it with async memos that suspend under `<Loading>`; this keeps the
 * non-suspending behaviour the screens were written for:
 *
 * - `data()` is undefined until the first answer, and keeps the last value while reloading.
 * - `data.loading` is true as soon as there is something to load.
 * - A source of undefined, null or false loads nothing.
 * - A failed load sets `data.error`, and reading `data()` then throws it.
 */
export interface Resource<T> {
  (): T | undefined;
  readonly loading: boolean;
  readonly error: unknown;
}

type Source<S> = () => S | undefined | null | false;
type Fetcher<S, T> = (source: S) => T | Promise<T>;
type Result<T> = [Resource<T>, { refetch: () => void }];

export function createResource<T>(fetcher: () => T | Promise<T>): Result<T>;
export function createResource<T, S = unknown>(source: Source<S>, fetcher: Fetcher<S, T>): Result<T>;
export function createResource<T, S>(first: Source<S> | (() => T | Promise<T>), second?: Fetcher<S, T>): Result<T> {
  const source = (second ? first : () => true) as Source<S>;
  const fetcher = (second ?? first) as Fetcher<S, T>;

  const [reload, setReload] = createSignal(0);
  const key = createMemo(source);
  // A new object for every load, so an answer can be matched to the load that asked for it.
  const request = createMemo(() => {
    reload();
    return { key: key() };
  });
  type Request = { key: S | undefined | null | false };
  const [state, setState] = createSignal<{ request?: Request; value?: T; error?: unknown }>({});

  const idle = (k: Request['key']) => k === undefined || k === null || k === false;
  let latest: Request | undefined;

  createEffect(
    () => request(),
    (current) => {
      latest = current;
      if (idle(current.key)) return;
      void Promise.resolve()
        .then(() => fetcher(current.key as S))
        .then(
          (value) => {
            if (latest === current) setState({ request: current, value });
          },
          (error: unknown) => {
            console.error('Load failed:', error);
            if (latest === current) setState((s) => ({ request: current, value: s.value, error: error ?? new Error('Load failed') }));
          },
        );
    },
  );

  const error = () => (state().request === request() ? state().error : undefined);
  const read = () => {
    const failed = error();
    if (failed !== undefined) throw failed;
    return state().value;
  };
  Object.defineProperties(read, {
    loading: { get: () => !idle(request().key) && state().request !== request() },
    error: { get: error },
  });

  return [read as Resource<T>, { refetch: () => setReload((n) => n + 1) }];
}
