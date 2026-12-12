import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { THEME_STORAGE_KEY, themeInitScript } from "../src/lib/theme.ts";

function applySavedTheme(getItem) {
  const dataset = { theme: "dark" };
  runInNewContext(themeInitScript, {
    document: { documentElement: { dataset } },
    localStorage: { getItem },
  });
  return dataset.theme;
}

test("the initial theme script applies a stored light preference without hydration", () => {
  assert.equal(applySavedTheme((key) => {
    assert.equal(key, THEME_STORAGE_KEY);
    return "light";
  }), "light");
});

test("the initial theme script keeps the server default for missing or invalid storage", () => {
  for (const storedTheme of [null, "dark", "sepia"]) {
    assert.equal(applySavedTheme(() => storedTheme), "dark");
  }
});

test("the initial theme script leaves the page usable when storage is blocked", () => {
  assert.equal(applySavedTheme(() => {
    throw new Error("Storage unavailable");
  }), "dark");
});
