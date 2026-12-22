import { type DependencyList, type EffectCallback, useEffect, useRef } from "react";

/** Run an effect once on mount (replaces `react-use/useEffectOnce`). */
export function useEffectOnce(effect: EffectCallback): void {
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional mount-only effect
  useEffect(effect, []);
}

/** Run a cleanup callback on unmount using the latest closure (replaces `react-use/useUnmount`). */
export function useUnmount(fn: () => void): void {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => () => fnRef.current(), []);
}

/** Declarative interval (replaces `react-use/useInterval`; pass `null` to pause). */
export function useInterval(callback: () => void, delay: number | null): void {
  const savedCallback = useRef(callback);
  savedCallback.current = callback;
  useEffect(() => {
    if (delay === null) return;
    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

/** Debounced effect callback (replaces `react-use/useDebounce`). */
export function useDebounce(fn: () => void, ms: number, deps: DependencyList): void {
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    const id = setTimeout(() => fnRef.current(), ms);
    return () => clearTimeout(id);
  }, [...deps, ms]);
}
