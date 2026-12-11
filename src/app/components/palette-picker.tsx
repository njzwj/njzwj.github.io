"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";

const palettes = [
  { id: "sage", en: "Sage", zh: "鼠尾草", descriptionEn: "Original · soft olive", descriptionZh: "原配色 · 柔和橄榄绿" },
  { id: "newsprint", en: "Newsprint", zh: "报纸", descriptionEn: "Neutral paper · burgundy", descriptionZh: "中性纸色 · 酒红" },
  { id: "tide", en: "Tide", zh: "潮汐", descriptionEn: "Cool gray · ocean blue", descriptionZh: "冷灰 · 海蓝" },
  { id: "ember", en: "Ember", zh: "余烬", descriptionEn: "Warm charcoal · rust", descriptionZh: "暖炭色 · 铁锈红" },
] as const;
const storageKey = "blog-palette";

function getPalette(value: string | null | undefined) {
  return palettes.find((palette) => palette.id === value)?.id ?? "sage";
}

export const paletteInitScript = `
try {
  const palette = localStorage.getItem(${JSON.stringify(storageKey)});
  if (${JSON.stringify(palettes.map((palette) => palette.id))}.includes(palette)) {
    document.documentElement.dataset.palette = palette;
  }
} catch (error) {
  console.warn("Could not restore the blog palette.", error);
}`;

export default function PalettePicker({ locale }: { locale: Locale }) {
  const [palette, setPalette] = useState<ReturnType<typeof getPalette>>("sage");
  const [mounted, setMounted] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const label = locale === "en" ? "Color palette" : "配色";

  useEffect(() => {
    setPalette(getPalette(document.documentElement.dataset.palette));
    setMounted(true);
    function syncPalette(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return;
      const next = getPalette(event.newValue);
      document.documentElement.dataset.palette = next;
      setPalette(next);
    }
    window.addEventListener("storage", syncPalette);
    return () => window.removeEventListener("storage", syncPalette);
  }, []);

  function choosePalette(value: typeof palette) {
    setPalette(value);
    document.documentElement.dataset.palette = value;
    try {
      localStorage.setItem(storageKey, value);
      setSaveError(false);
    } catch (error) {
      console.warn("Could not save the blog palette.", error);
      setSaveError(true);
    }
  }

  return (
    <details className="palette-picker" onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.currentTarget.open = false;
        event.currentTarget.querySelector("summary")?.focus();
      }
    }}>
      <summary aria-label={label} title={label}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 3v18M3 12h18" />
          <path d="M12 3a9 9 0 0 1 9 9h-9Z" fill="currentColor" />
        </svg>
      </summary>
      <div className="palette-panel">
        <fieldset disabled={!mounted}>
          <legend>{label}</legend>
          {palettes.map((option) => (
            <label className="palette-option" key={option.id}>
              <input type="radio" name="palette" value={option.id} checked={palette === option.id}
                onChange={() => choosePalette(option.id)} />
              <div>
                <div>{locale === "en" ? option.en : option.zh}</div>
                <small>{locale === "en" ? option.descriptionEn : option.descriptionZh}</small>
              </div>
            </label>
          ))}
        </fieldset>
        <p className="palette-note">{locale === "en" ? "Each palette works in light and dark mode." : "每种配色均支持浅色和深色模式。"}</p>
        {saveError && <p className="palette-note" role="status">{locale === "en"
          ? "Applied for this visit, but your browser could not save the choice."
          : "本次已应用，但浏览器无法保存此选择。"}</p>}
      </div>
    </details>
  );
}
