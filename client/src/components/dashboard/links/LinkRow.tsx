"use client";

import { TextField } from "@/components/ui/TextField/TextField";
import { useValidationError } from "@/hooks/useValidationError";
import { linkSchema } from "@/schemas/linkSchema";
import { IEditableLink } from "@/types/links";
import { getLinkIcon } from "@/utils/getLinkIcon";
import { getRandomLinkPlaceholder } from "@/utils/getRandomLinkPlaceholder";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaGripVertical, FaTrash } from "react-icons/fa6";
import styles from "./LinkRow.module.scss";

interface LinkRowProps {
  link: IEditableLink;
  dragId: string;
  showErrors: boolean;
  onChange: (patch: Partial<IEditableLink>) => void;
  onRemove: () => void;
}

export function LinkRow({ link, dragId, showErrors, onChange, onRemove }: LinkRowProps) {
  const t = useTranslations("Dashboard.links");
  const errText = useValidationError();
  const [placeholder] = useState(getRandomLinkPlaceholder);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: dragId
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  const issues = showErrors ? linkSchema.safeParse(link).error?.issues : undefined;
  const fieldError = (field: "title" | "url") =>
    errText(issues?.find(issue => issue.path[0] === field)?.message);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${styles.row} ${isDragging ? styles.dragging : ""}`}
    >
      <button
        type="button"
        className={styles.handle}
        aria-label={t("dragAria")}
        {...attributes}
        {...listeners}
      >
        <FaGripVertical />
      </button>
      <span className={styles.icon}>{getLinkIcon(link.url || "https://")}</span>
      <div className={styles.fields}>
        <TextField
          id={`link-title-${dragId}`}
          label={t("titleLabel")}
          placeholder={placeholder.name}
          value={link.title}
          error={fieldError("title")}
          onChange={e => onChange({ title: e.target.value })}
        />
        <TextField
          id={`link-url-${dragId}`}
          label={t("urlLabel")}
          placeholder={placeholder.url}
          value={link.url}
          error={fieldError("url")}
          onChange={e => onChange({ url: e.target.value })}
        />
      </div>
      <button
        type="button"
        className={styles.removeButton}
        onClick={onRemove}
        aria-label={t("removeAria")}
      >
        <FaTrash />
      </button>
    </div>
  );
}
