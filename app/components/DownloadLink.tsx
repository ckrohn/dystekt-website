import { Icon } from "./Icon";

export function DownloadLink({ item, className = "action" }: {
  item: { file: string; downloadLabel: string };
  className?: string;
}) {
  return (
    <a className={className} href={item.file} download>
      <Icon name="download" />{item.downloadLabel}
    </a>
  );
}
