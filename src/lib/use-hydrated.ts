import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// false en el servidor y durante la carga inicial; true cuando la página ya está lista.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}