"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "../components/Icon";
import { ImageViewer, PhotoCredit } from "../archive/ImageViewer";
import { photoPath, photoSources, type Album, type LivePhoto } from "../lib/photos";
import styles from "../archive/archive.module.css";

type AlbumProps = {
  album: Album;
  date: string;
  dateLabel: string;
  title: string;
  venue: string;
  first: boolean;
  reverse: boolean;
};

export function ShowAlbum({ album, date, title, venue, dateLabel, first, reverse }: AlbumProps) {
  const { photos, credit } = album;
  const [selected, setSelected] = useState<number | null>(null);
  const count = photos.length;
  const single = count === 1;

  function thumbnail(photo: LivePhoto, index: number) {
    // Covering the tall column with a landscape shot uses the full height of the photo.
    const sizes = single ? "min(90vw, 1440px)"
      : index === 0 || (index === 2 && photo.width > photo.height) ? "(max-width: 760px) 90vw, min(49vw, 790px)"
      : index === 3 ? "(max-width: 760px) 90vw, min(24vw, 400px)"
      : "(max-width: 760px) 45vw, min(25vw, 400px)";
    return (
      <button key={photo.id} type="button" aria-haspopup="dialog" onClick={() => setSelected(index)}
        aria-label={`Enlarge photo ${index + 1} of ${count} · ${photo.alt}`}>
        <img src={photoPath(date, photo)} srcSet={photoSources(date, photo)} sizes={sizes}
          width={photo.width} height={photo.height} alt={photo.alt} style={{ objectPosition: photo.position }}
          loading={first && index === 0 ? "eager" : "lazy"} />
        {index === 3 && count > 4
          ? <span className={styles.more}>+ {count - 4} photos</span>
          : <span className={styles.expand}><Icon name="expand" /></span>}
      </button>
    );
  }

  return (
    <section className={`wrap ${styles.album}`} id={`show-${date}`} aria-labelledby={`album-${date}`}>
      <div className={styles.heading}>
        <h2 id={`album-${date}`}>
          <Link href={`/gigs/${date}`}>{title} <Icon name="arrow-right" /></Link>
        </h2>
        <p><time dateTime={date}>{dateLabel}</time> <i /> {venue}</p>
        <Link className="action" href={`/gigs/${date}`}>Event details <Icon name="arrow-right" /></Link>
      </div>
      <div className={count >= 4 ? `${styles.mosaic} ${reverse ? styles.reverse : ""}` : single ? styles.single : styles.grid}>
        {photos.slice(0, 4).map(thumbnail)}
      </div>
      <div className={styles.caption}>
        {credit && <PhotoCredit handle={credit} />}
        {count > 4 && (
          <details>
            <summary className="action">
              <span>Show all {count} photos</span><span>Show fewer photos</span> <Icon name="arrow-down" />
            </summary>
            <div className={styles.grid}>
              {photos.slice(4).map((photo, index) => thumbnail(photo, index + 4))}
            </div>
          </details>
        )}
      </div>
      {selected !== null && (
        <ImageViewer initial={selected} onClose={() => setSelected(null)} credit={credit}
          images={photos.map(photo => ({
            src: photoPath(date, photo),
            thumbnail: photoPath(date, photo, photo.width > 480 ? 480 : undefined),
            alt: photo.alt,
            caption: `${title} · ${dateLabel}`,
          }))} />
      )}
    </section>
  );
}
