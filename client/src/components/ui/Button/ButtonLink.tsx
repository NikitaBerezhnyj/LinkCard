import Link from "next/link";
import { ComponentProps } from "react";
import { ButtonStyleProps, getButtonClassName } from "./Button";

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyleProps;

export function ButtonLink({ variant, size, fullWidth, className, ...rest }: ButtonLinkProps) {
  return <Link className={getButtonClassName({ variant, size, fullWidth, className })} {...rest} />;
}
