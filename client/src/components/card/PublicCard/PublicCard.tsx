"use client";

import { AvatarPlaceholder } from "@/components/ui/AvatarPlaceholder/AvatarPlaceholder";
import { Logo } from "@/components/ui/Logo/Logo";
import { IUser } from "@/types/user";
import { buildCardStyle } from "@/utils/buildCardStyle";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { FaArrowLeft } from "react-icons/fa6";
import { IoQrCode } from "react-icons/io5";
import { CardLinksList } from "../CardLinksList/CardLinksList";
import { CardQr } from "../CardQr/CardQr";
import styles from "./PublicCard.module.scss";

interface PublicCardProps {
  user: IUser;
  cardUrl: string;
  className?: string;
  withHeader?: boolean;
  showCta?: boolean;
}

export function PublicCard({
  user,
  cardUrl,
  className,
  withHeader = false,
  showCta = false
}: PublicCardProps) {
  const t = useTranslations("Card");
  const [isFlipped, setIsFlipped] = useState(false);
  const pageStyle = buildCardStyle(user.styles);
  const showQrButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);

  function flip(next: boolean) {
    flushSync(() => setIsFlipped(next));
    (next ? backButton : showQrButton).current?.focus();
  }

  return (
    <div className={`${styles.wrapper} ${className ?? ""}`} style={pageStyle}>
      {withHeader && (
        <header className={styles.header}>
          <Logo />
          {showCta && (
            <Link href="/register" className={styles.cta}>
              {t("createOwn")}
            </Link>
          )}
        </header>
      )}

      <div className={`${styles.card} ${isFlipped ? styles.flipped : ""}`}>
        <div className={styles.front} inert={isFlipped}>
          <button
            type="button"
            className={styles.flipButton}
            ref={showQrButton}
            onClick={() => flip(true)}
            aria-label={t("showQrAria")}
          >
            <IoQrCode />
          </button>

          <div className={styles.head}>
            {user.avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatar} alt={user.username} className={styles.avatar} />
            ) : (
              <AvatarPlaceholder username={user.username} size={84} className={styles.avatar} />
            )}

            <h1 className={styles.username}>{user.username}</h1>

            {user.bio && <p className={styles.bio}>{user.bio}</p>}
          </div>

          <div className={styles.linksScroll}>
            <CardLinksList links={user.links} />
          </div>
        </div>

        <div className={styles.back} inert={!isFlipped}>
          <button
            type="button"
            className={styles.flipButton}
            ref={backButton}
            onClick={() => flip(false)}
            aria-label={t("backAria")}
          >
            <FaArrowLeft />
          </button>

          <CardQr value={cardUrl} />
        </div>
      </div>
    </div>
  );
}
