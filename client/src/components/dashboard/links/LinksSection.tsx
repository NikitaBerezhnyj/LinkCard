"use client";

import { Button } from "@/components/ui/Button/Button";
import { SectionCard } from "@/components/ui/SectionCard/SectionCard";
import { MAX_LINKS } from "@/constants/constants";
import { useUpdateLinks } from "@/hooks/dashboard/useUpdateLinks";
import { linkSchema } from "@/schemas/linkSchema";
import { IEditableLink } from "@/types/links";
import { IUser } from "@/types/user";
import { normalizeLinkUrl } from "@/utils/linkNormalize";
import { createEmptyLink, toEditableLinks } from "@/utils/toEditableLinks";
import {
  DndContext,
  DragEndEvent,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { FaPlus } from "react-icons/fa6";
import { LinkRow } from "./LinkRow";
import styles from "./LinksSection.module.scss";

function toSnapshot(items: { title: string; url: string }[]) {
  return JSON.stringify(items.map(item => [item.title.trim(), normalizeLinkUrl(item.url.trim())]));
}

export function LinksSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.links");
  const tCommon = useTranslations("Common");
  const [links, setLinks] = useState<IEditableLink[]>(() => toEditableLinks(user.links));
  const [savedSnapshot, setSavedSnapshot] = useState(() => toSnapshot(toEditableLinks(user.links)));
  const updateLinks = useUpdateLinks();
  const [showErrors, setShowErrors] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleChange(key: string, patch: Partial<IEditableLink>) {
    setLinks(prev => prev.map(link => (link.key === key ? { ...link, ...patch } : link)));
  }

  function handleRemove(key: string) {
    setLinks(prev => prev.filter(link => link.key !== key));
  }

  function handleAdd() {
    setLinks(prev => [...prev, createEmptyLink()]);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setLinks(prev => {
      const oldIndex = prev.findIndex(link => link.key === active.id);
      const newIndex = prev.findIndex(link => link.key === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  function handleSave() {
    const payload = [];

    for (const link of links) {
      const result = linkSchema.safeParse(link);
      if (!result.success) {
        setShowErrors(true);
        return;
      }
      payload.push({ id: link.id, ...result.data });
    }

    updateLinks.mutate(payload, {
      onSuccess: updatedUser => {
        const next = toEditableLinks(updatedUser.links);
        setLinks(next);
        setSavedSnapshot(toSnapshot(next));
        setShowErrors(false);
      }
    });
  }

  const isDirty = toSnapshot(links) !== savedSnapshot;

  return (
    <SectionCard
      title={t("title")}
      description={t("description")}
      hint={isDirty ? tCommon("unsaved") : undefined}
      footer={
        <Button type="button" onClick={handleSave} disabled={!isDirty || updateLinks.isPending}>
          {updateLinks.isPending ? tCommon("saving") : t("save")}
        </Button>
      }
    >
      <div className={styles.editor}>
        {links.length > 0 ? (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={links.map(l => l.key)} strategy={verticalListSortingStrategy}>
              <div className={styles.list}>
                {links.map(link => (
                  <LinkRow
                    key={link.key}
                    dragId={link.key}
                    link={link}
                    showErrors={showErrors}
                    onChange={patch => handleChange(link.key, patch)}
                    onRemove={() => handleRemove(link.key)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <div className={styles.empty}>
            <p className={styles.emptyTitle}>{t("emptyTitle")}</p>
            <p className={styles.emptyText}>{t("emptyText")}</p>
          </div>
        )}

        {links.length < MAX_LINKS ? (
          <button type="button" className={styles.addButton} onClick={handleAdd}>
            <FaPlus /> {t("add")}
          </button>
        ) : (
          <p className={styles.emptyText}>{t("limit", { count: MAX_LINKS })}</p>
        )}
      </div>
    </SectionCard>
  );
}
