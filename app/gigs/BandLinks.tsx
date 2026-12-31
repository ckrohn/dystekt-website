import type { Gig } from "../lib/gigs";

export function BandLinks({ bands }: { bands: Gig["bands"] }) {
  return bands.map((band) => band.instagram ? (
    <a key={band.name} href={band.instagram} target="_blank" rel="noreferrer">
      {band.name}<span className="visually-hidden"> on Instagram</span>
    </a>
  ) : (
    <span key={band.name}>{band.name}</span>
  ));
}
