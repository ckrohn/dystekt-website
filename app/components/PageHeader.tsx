import type { ReactNode } from "react";

export function PageHeader({ title, intro, children }: {
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="mast">
      <div className="wrap">
        <h1>{title}</h1>
        {intro && <p className="page-lede">{intro}</p>}
        {children}
      </div>
    </header>
  );
}
