import Image from "next/image";
import Link from "next/link";
import styles from "./Logo.module.scss";

export function Logo() {
  return (
    <Link href="/" className={styles.logo}>
      <Image src="/icon.svg" alt="" width={32} height={32} unoptimized />
      <span>LinkCard</span>
    </Link>
  );
}
