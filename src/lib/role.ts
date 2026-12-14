"use client";

import { useSyncExternalStore } from "react";
import { ROLES, type RoleId } from "./skillmap";

/** The role the learner is preparing for, kept in localStorage under `role:v1`. */
const KEY = "role:v1";

let cache: RoleId | null = null;
const listeners = new Set<() => void>();

export function parseRole(raw: string | null): RoleId {
  return ROLES.find((r) => r.id === raw)?.id ?? "all";
}

function read(): RoleId {
  if (cache) return cache;
  try {
    cache = parseRole(localStorage.getItem(KEY));
  } catch {
    cache = "all";
  }
  return cache;
}

function setRole(role: RoleId) {
  cache = role;
  try {
    localStorage.setItem(KEY, role);
  } catch {
    // Storage full or disabled: keep the in-memory copy for this session.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useRole(): [RoleId, (role: RoleId) => void] {
  return [useSyncExternalStore(subscribe, read, () => "all" as const), setRole];
}
