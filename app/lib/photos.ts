import albums from "../../data/live-photos.json";

export type LivePhoto = {
  id: string;
  width: number;
  height: number;
  alt: string;
  position?: string;
};

export type Album = {
  credit?: string;
  photos: LivePhoto[];
};

export const photoAlbums: Record<string, Album> = albums;

export function photoPath(date: string, photo: LivePhoto, width?: number) {
  return `/media/live/${date}/${photo.id}${width ? "-" + width : ""}.webp`;
}

export function photoSources(date: string, photo: LivePhoto) {
  const sources = [480, 960]
    .filter(width => width < photo.width)
    .map(width => `${photoPath(date, photo, width)} ${width}w`);
  return [...sources, `${photoPath(date, photo)} ${photo.width}w`].join(", ");
}
