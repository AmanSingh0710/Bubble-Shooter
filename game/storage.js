import { useMemo, useSyncExternalStore } from "react";

export const STORAGE_KEY = "bubble-shooter-save-v1";

function subscribeToSave(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("bubble-save-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("bubble-save-change", callback);
  };
}

function getSaveSnapshot() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || "{}";
  } catch (error) {
    console.error("Could not read the saved game.", error);
    return "{}";
  }
}

function parseSnapshot(snapshot, description) {
  try {
    return JSON.parse(snapshot);
  } catch (error) {
    console.error(`Could not parse ${description}.`, error);
    return {};
  }
}

export function useGameSave() {
  const snapshot = useSyncExternalStore(subscribeToSave, getSaveSnapshot, () => "{}");
  return useMemo(() => parseSnapshot(snapshot, "the saved game"), [snapshot]);
}

function subscribeToSettings(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener("bubble-settings-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("bubble-settings-change", callback);
  };
}

function getSettingSnapshot(name, fallback) {
  try {
    return window.localStorage.getItem(`bubble-shooter-${name}`) || JSON.stringify(fallback);
  } catch (error) {
    console.error(`Could not read the ${name} setting.`, error);
    return JSON.stringify(fallback);
  }
}

export function useGameSetting(name, fallback) {
  const snapshot = useSyncExternalStore(
    subscribeToSettings,
    () => getSettingSnapshot(name, fallback),
    () => JSON.stringify(fallback),
  );
  return useMemo(() => parseSnapshot(snapshot, `the ${name} setting`), [name, snapshot]);
}

export function useTodayKey() {
  return useSyncExternalStore(
    () => () => {},
    () => new Date().toISOString().slice(0, 10),
    () => "",
  );
}

export function readSave() {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (error) {
    console.error("Could not read the saved game.", error);
    return {};
  }
}

export function writeSave(update) {
  if (typeof window === "undefined") return;
  try {
    const current = readSave();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...update }));
    window.dispatchEvent(new Event("bubble-save-change"));
  } catch (error) {
    console.error("Could not save your game.", error);
  }
}

export function loadSetting(name, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const value = window.localStorage.getItem(`bubble-shooter-${name}`);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    console.error(`Could not read the ${name} setting.`, error);
    return fallback;
  }
}

export function saveSetting(name, value) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`bubble-shooter-${name}`, JSON.stringify(value));
    window.dispatchEvent(new Event("bubble-settings-change"));
  } catch (error) {
    console.error(`Could not save the ${name} setting.`, error);
  }
}
