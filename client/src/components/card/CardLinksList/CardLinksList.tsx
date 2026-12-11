import { IUserLink } from "@/types/user";
import { FaArrowRight } from "react-icons/fa6";
import styles from "./CardLinksList.module.scss";

export function CardLinksList({ links }: { links: IUserLink[] }) {
  return (
    <ul className={styles.list}>
      {links
        .toSorted((a, b) => a.order - b.order)
        .map(link => (
          <li key={link.id}>
            <a href={link.url} target="_blank" rel="noreferrer noopener" className={styles.link}>
              <span className={styles.title}>{link.title}</span>
              <FaArrowRight className={styles.arrow} aria-hidden />
            </a>
          </li>
        ))}
    </ul>
  );
}
