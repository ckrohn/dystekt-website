export function PageHeader({ title, intro, scene = false }: {
  title: string;
  intro?: string;
  scene?: boolean;
}) {
  return (
    <header className={scene ? "mast scene-mast" : "mast"}>
      <div className="wrap">
        <h1>{title}</h1>
        {intro && <p className="page-lede">{intro}</p>}
      </div>
    </header>
  );
}
