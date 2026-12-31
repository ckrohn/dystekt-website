import { Fragment } from "react";
import type { Gig } from "../lib/gigs";

export function BandLinks({ bands }: { bands: Gig["bands"] }) {
  return (
    <span className="bands">
      {bands.map((band, index) => (
        <Fragment key={band.name}>
          {index > 0 && <span className="dot"> · </span>}
          {band.instagram ? (
            <a className="artist" href={band.instagram} target="_blank" rel="noreferrer">
              {band.name}<span className="visually-hidden"> on Instagram</span>
            </a>
          ) : (
            <span>{band.name}</span>
          )}
        </Fragment>
      ))}
    </span>
  );
}
