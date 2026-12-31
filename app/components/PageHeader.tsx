export function PageHeader({ title, intro }: {
  title: string;
  intro?: string;
}) {
  return (
    <header className="mast">
      <div className="wrap">
        <h1>{title}</h1>
        {intro && <p className="page-lede">{intro}</p>}
      </div>
    </header>
  );
}
