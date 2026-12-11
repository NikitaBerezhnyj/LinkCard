"use client";

import { Button } from "@/components/ui/Button/Button";
import { Panel } from "@/components/ui/Panel/Panel";
import { MAX_LINKS } from "@/constants/constants";
import { useUpdateLinks } from "@/hooks/dashboard/useUpdateLinks";
import { linkSchema } from "@/schemas/linkSchema";
import { keepIfChanged, useDraftStore } from "@/stores/draftStore";
import { IEditableLink } from "@/types/links";
import { IUser } from "@/types/user";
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

export function LinksSection({ user }: { user: IUser }) {
  const t = useTranslations("Dashboard.links");
  const tCommon = useTranslations("Common");
  const draft = useDraftStore(state => state.links);
  const saved = toEditableLinks(user.links);
  const links = draft ?? saved;
  const setLinks = (next: IEditableLink[]) =>
    useDraftStore.setState({ links: keepIfChanged(next, saved) });
  const updateLinks = useUpdateLinks();
  const [showErrors, setShowErrors] = useState(false);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  function handleChange(key: string, patch: Partial<IEditableLink>) {
    setLinks(links.map(link => (link.key === key ? { ...link, ...patch } : link)));
  }

  function handleRemove(key: string) {
    setLinks(links.filter(link => link.key !== key));
  }

  function handleAdd() {
    setLinks([...links, createEmptyLink()]);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex(link => link.key === active.id);
    const newIndex = links.findIndex(link => link.key === over.id);
    setLinks(arrayMove(links, oldIndex, newIndex));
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

    updateLinks.mutate(payload, { onSuccess: () => setShowErrors(false) });
  }

  const isDirty = draft !== null;

  return (
    <Panel
      pageTitle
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
    </Panel>
  );
}
