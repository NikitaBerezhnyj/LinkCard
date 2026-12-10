"use client";

import { Button } from "@/components/ui/Button/Button";
import { SectionCard } from "@/components/ui/SectionCard/SectionCard";
import { MAX_LINKS } from "@/constants/constants";
import { useUpdateLinks } from "@/hooks/dashboard/useUpdateLinks";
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
  return JSON.stringify(
    items
      .filter(item => item.title.trim() && item.url.trim())
      .map(item => [item.title.trim(), normalizeLinkUrl(item.url.trim())])
  );
}

export function LinksSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.links");
  const tCommon = useTranslations("Common");
  const [links, setLinks] = useState<IEditableLink[]>(() => toEditableLinks(user.links));
  const [savedSnapshot, setSavedSnapshot] = useState(() => toSnapshot(toEditableLinks(user.links)));
  const updateLinks = useUpdateLinks();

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
    const payload = links
      .filter(link => link.title.trim() && link.url.trim())
      .map(link => ({
        id: link.id,
        title: link.title.trim(),
        url: normalizeLinkUrl(link.url.trim())
      }));

    updateLinks.mutate(payload, {
      onSuccess: updatedUser => {
        const next = toEditableLinks(updatedUser.links);
        setLinks(next);
        setSavedSnapshot(toSnapshot(next));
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
