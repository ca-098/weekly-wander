// Color themes. "forest" is free; the others unlock at milestones (see rewards table).
export const THEMES = {
  forest: {
    label: "Trailhead",
    colors: {
      cream: "#fbf6ec", sand: "#f1e6d2", paper: "#fffdf8", forest: "#2f5d46", "forest-dark": "#1f3f2f",
      moss: "#7a9a6b", sunset: "#e8793a", "sunset-soft": "#f6c9a4", line: "#e4d8c3",
    },
  },
  sunset: {
    label: "Golden Hour",
    colors: {
      cream: "#fdf3e7", sand: "#f8e1c8", paper: "#fffaf3", forest: "#a8481f", "forest-dark": "#6e2c12",
      moss: "#b8773a", sunset: "#7d4a8c", "sunset-soft": "#f2c4a0", line: "#efd6b8",
    },
  },
  lake: {
    label: "Lakeside",
    colors: {
      cream: "#f1f6f7", sand: "#dce9ec", paper: "#fbfdfd", forest: "#2b5f75", "forest-dark": "#1b3f50",
      moss: "#6f9a8d", sunset: "#e07a5f", "sunset-soft": "#f4c7b8", line: "#cfe0e5",
    },
  },
} as const;

export type ThemeKey = keyof typeof THEMES;
export const FREE_THEMES: ThemeKey[] = ["forest"];
export const FREE_ICONS = ["🥾", "🌲", "🧭", "🚲", "☕"];

export function isThemeKey(v: unknown): v is ThemeKey {
  return typeof v === "string" && v in THEMES;
}

/** CSS that swaps the app's color variables for the chosen theme. */
export function themeCss(theme: string) {
  if (!isThemeKey(theme) || theme === "forest") return "";
  const vars = Object.entries(THEMES[theme].colors)
    .map(([k, v]) => `--${k}:${v};`)
    .join("");
  return `:root{${vars}}`;
}
