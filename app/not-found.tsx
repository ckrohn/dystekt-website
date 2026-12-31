import Link from "next/link";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";

const redirectScript = `
  (() => {
    let seconds = 5;
    const countdown = document.getElementById("redirect-countdown");
    const interval = window.setInterval(() => {
      seconds -= 1;
      if (countdown) countdown.textContent = String(Math.max(seconds, 0));
      if (seconds <= 0) window.clearInterval(interval);
    }, 1000);

    window.setTimeout(() => window.location.replace("/"), 5000);
  })();
`;

export default function NotFound() {
  return (
    <div className="site-shell">
      <SiteHeader />
      <main className="lost">
        <div className="missing wrap">
          <h1>404</h1>
          <h2>Page not found.</h2>
          <p>Signal lost. The page you were looking for does not exist or has moved.</p>
          <p aria-live="polite">
            Returning home in <strong id="redirect-countdown">5</strong> seconds.
          </p>
          <Link className="button" href="/">Go home now</Link>
        </div>
      </main>
      <SiteFooter />
      <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
    </div>
  );
}
