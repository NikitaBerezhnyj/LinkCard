"use client";

import { AvatarPlaceholder } from "@/components/ui/AvatarPlaceholder/AvatarPlaceholder";
import { getCardFont } from "@/constants/cardFonts";
import { IUser } from "@/types/user";
import { buildCardStyle } from "@/utils/buildCardStyle";
import { getCardName } from "@/utils/cardName";
import { buildVCard } from "@/utils/vcard";
import { useTranslations } from "next-intl";
import { ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaArrowLeft } from "react-icons/fa6";
import { IoQrCode } from "react-icons/io5";
import { CardLinksList } from "../CardLinksList/CardLinksList";
import { CardQr } from "../CardQr/CardQr";
import styles from "./PublicCard.module.scss";

interface PublicCardProps {
  user: IUser;
  cardUrl: string;
  header?: ReactNode;
  heading?: "h1" | "h2";
  defaultFlipped?: boolean;
}

export function PublicCard({
  user,
  cardUrl,
  header,
  heading: Heading = "h2",
  defaultFlipped = false
}: PublicCardProps) {
  const t = useTranslations("Card");
  const [isFlipped, setIsFlipped] = useState(defaultFlipped);
  const showQrButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const name = getCardName(user);

  function flip(next: boolean) {
    flushSync(() => setIsFlipped(next));
    (next ? backButton : showQrButton).current?.focus();
  }

  return (
    <div className={styles.root} style={buildCardStyle(user.styles)}>
      {header}

      <div className={styles.stage}>
        <div
          className={`${styles.card} ${isFlipped ? styles.flipped : ""}`}
          data-font={getCardFont(user.styles?.font).id}
        >
          <div className={styles.face} inert={isFlipped}>
            <div className={styles.body}>
              <div className={styles.head}>
                {user.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.avatar} alt={name} className={styles.avatar} />
                ) : (
                  <AvatarPlaceholder username={name} size={72} className={styles.avatar} />
                )}
                <div className={styles.who}>
                  <Heading className={styles.name} data-long={name.length > 24 || undefined}>
                    {name}
                  </Heading>
                  {name !== user.username && <p className={styles.username}>@{user.username}</p>}
                </div>
              </div>

              {user.bio && (
                <div className={styles.bio}>
                  <span className={styles.bioLabel}>{t("bioLabel")}</span>
                  <p>{user.bio}</p>
                </div>
              )}

              {user.links.length > 0 && (
                <div className={styles.links}>
                  <CardLinksList links={user.links} />
                </div>
              )}
            </div>

            <div className={styles.actions}>
              <a
                className={styles.save}
                href={`data:text/vcard;charset=utf-8,${encodeURIComponent(buildVCard(user, cardUrl))}`}
                download={`${user.username}.vcf`}
              >
                {t("saveContact")}
              </a>
              <button
                type="button"
                className={styles.action}
                ref={showQrButton}
                onClick={() => flip(true)}
                aria-label={t("showQrAria")}
              >
                <IoQrCode aria-hidden />
              </button>
            </div>
          </div>

          <div className={`${styles.face} ${styles.back}`} inert={!isFlipped}>
            <div className={styles.qr}>
              <CardQr value={cardUrl} />
            </div>
            <div className={styles.actions}>
              <button
                type="button"
                className={styles.action}
                ref={backButton}
                onClick={() => flip(false)}
                aria-label={t("backAria")}
              >
                <FaArrowLeft aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
