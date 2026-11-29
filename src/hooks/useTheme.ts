import { useEffect, useState } from "react";
import {
  DARK_QUERY,
  THEME_STORAGE_KEY,
  type Theme,
  applyThemeOverride,
  getEffectiveTheme,
  getStoredTheme,
  setTheme,
  updateThemeColor,
} from "../helpers/theme";

const useTheme = () => {
  const [theme, setThemeState] = useState<Theme>(getEffectiveTheme);

  useEffect(() => {
    const mediaQuery = window.matchMedia(DARK_QUERY);

    // The system setting changed: CSS already follows it when there is no
    // override, so only the label and the theme-color need refreshing.
    const handleSystemChange = () => {
      const effectiveTheme = getEffectiveTheme();
      updateThemeColor(effectiveTheme);
      setThemeState(effectiveTheme);
    };

    // The theme was changed in another tab.
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== null && event.key !== THEME_STORAGE_KEY) return;
      applyThemeOverride(getStoredTheme());
      setThemeState(getEffectiveTheme());
    };

    // Safari < 14 only supports the deprecated addListener API.
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleSystemChange);
    } else {
      mediaQuery.addListener(handleSystemChange);
    }
    window.addEventListener("storage", handleStorage);

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener("change", handleSystemChange);
      } else {
        mediaQuery.removeListener(handleSystemChange);
      }
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme: Theme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    setThemeState(nextTheme);
  };

  return { theme, toggleTheme };
};

export default useTheme;
