export type Theme = "dark" | "light";

export const THEME_STORAGE_KEY = "codeforge_theme";

// Apply the saved palette before any route content can paint.
export const themeInitScript = `try {
  var savedTheme = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch {}`;
