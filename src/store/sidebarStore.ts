"use client";

import { useSyncExternalStore } from "react";

type SidebarState = {
  isFloating: boolean;
  isCollapsed: boolean;
  isAppMode: boolean;
};

type SidebarStore = SidebarState & {
  setFloating: (v: boolean) => void;
  setCollapsed: (v: boolean) => void;
  setAppMode: (v: boolean) => void;
};

let state: SidebarState = { isFloating: false, isCollapsed: false, isAppMode: false };
const listeners = new Set<() => void>();

function setState(partial: Partial<SidebarState>) {
  state = { ...state, ...partial };
  listeners.forEach((l) => l());
}

const actions = {
  setFloating: (v: boolean) => setState({ isFloating: v }),
  setCollapsed: (v: boolean) => setState({ isCollapsed: v }),
  setAppMode: (v: boolean) => setState({ isAppMode: v }),
};

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

const getSnapshot = () => state;

export function useSidebarStore(): SidebarStore {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...s, ...actions };
}
