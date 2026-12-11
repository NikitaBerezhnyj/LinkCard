"use client";

import { isValidHex } from "@/utils/color";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { HexColorPicker } from "react-colorful";
import styles from "./ColorField.module.scss";

interface ColorFieldProps {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  presets?: string[];
}

export function ColorField({ label, value, onChange, presets }: ColorFieldProps) {
  const t = useTranslations("Common");
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const color = value ?? "#ffffff";

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={styles.field} ref={wrapperRef}>
      <span className={styles.label}>{label}</span>
      <div className={styles.control}>
        <button
          type="button"
          className={styles.swatch}
          style={{ background: color }}
          onClick={() => setIsOpen(prev => !prev)}
          aria-label={t("pickColorFor", { label })}
        />
        <input
          type="text"
          className={styles.hexInput}
          aria-label={label}
          aria-invalid={!isValidHex(color)}
          value={color}
          onChange={e => onChange(e.target.value)}
        />
      </div>

      {presets && presets.length > 0 && (
        <div className={styles.presets}>
          {presets.map(preset => (
            <button
              key={preset}
              type="button"
              className={`${styles.presetSwatch} ${
                preset.toLowerCase() === color.toLowerCase() ? styles.presetActive : ""
              }`}
              style={{ background: preset }}
              onClick={() => onChange(preset)}
              aria-label={t("pickColor", { color: preset })}
              title={preset}
            />
          ))}
        </div>
      )}

      {isOpen && (
        <div className={styles.popover}>
          <HexColorPicker color={color} onChange={onChange} />
        </div>
      )}
    </div>
  );
}
