interface Props {
  children: string;
  placement: "cinema-connect" | "cinema-primary";
  href?: string;
}

/** Shared DOM and visual styles; placement classes only control header layout. */
export function GoldAction({ children, placement, href }: Props) {
  return (
    <a className={`${placement} gold-action`} href={href}
      role={href ? undefined : "link"} aria-disabled={href ? undefined : true}>
      {children} <span aria-hidden="true">→</span>
    </a>
  );
}
