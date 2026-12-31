import { members, widths } from "../../data/lineup.json";
import { SocialIcon } from "./SocialLinks";
import styles from "./Lineup.module.css";

type Member = (typeof members)[number];

function MemberPortrait({ member }: { member: Member }) {
  const src = `/media/${member.photo}`;
  const variants = widths.map(width => `${src}-${width}.webp ${width}w`);
  // The strip crops a 4:3 photo to fill the tile, so its height determines the source width.
  const stripSizes = "(max-width: 940px) clamp(300px, 85.33vw, 687px), clamp(480px, 42.67vw, 1120px)";
  const portrait = (
    <>
      <img src={`${src}.webp`} srcSet={[...variants, `${src}.webp 2160w`].join(", ")}
        sizes={stripSizes} style={{ objectPosition: member.position }}
        width={2160} height={1620} loading="lazy" alt={member.alt} />
      <h3 className={styles.label}>
        <span className={styles.name}>{member.name}</span>
        <span className={styles.role}>{member.role}</span>
      </h3>
    </>
  );

  if (!member.handle) return <div className={styles.shot}>{portrait}</div>;

  return (
    <a className={styles.shot} href={`https://www.instagram.com/${member.handle}`}
      target="_blank" rel="noopener noreferrer"
      aria-label={`${member.name}, ${member.role} — @${member.handle} on Instagram (opens in a new tab)`}>
      {portrait}
      <span className={styles.profile}>
        <SocialIcon name="instagram" />
        <span>@{member.handle}</span>
      </span>
    </a>
  );
}

export function Lineup() {
  return (
    <section id="line-up" aria-labelledby="members-title">
      <div className={`wrap ${styles.heading}`}>
        <h2 id="members-title">Line-up</h2>
        <p><b>Bass</b> TBA</p>
      </div>
      <ul className={styles.strip}>
        {members.map(member => (
          <li key={member.name}>
            <MemberPortrait member={member} />
          </li>
        ))}
      </ul>
    </section>
  );
}
