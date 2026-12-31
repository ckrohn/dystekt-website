"use client";

import { isPastGig, type Gig } from "../lib/gigs";
import { useToday } from "../lib/useToday";
import { GigCard } from "./GigCard";

export function GigDetail({ gig, buildDay, postId }: { gig: Gig; buildDay: string; postId?: string }) {
  const today = useToday(buildDay);
  return <GigCard gig={gig} archived={isPastGig(gig, today)} detail eager postId={postId} />;
}
