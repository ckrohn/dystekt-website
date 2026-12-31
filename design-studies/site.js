// Standalone concepts. Use the same content and links as the static site.
const { header, footer, pages, shows, music } = window.study;
const shell = document.querySelector(".site-shell");
const audio = document.querySelector("#audio");
const zoom = document.querySelector("#enlarge");
const icon = name => window.lucideIcons[name];
const find = (selector, root = shell) => root.querySelector(selector);
const style = new URLSearchParams(location.search).get("look");
const silver = style === "silver" || style === "framed";
const look = ["ember", "overprint", "blue", "current"].includes(style) ? style : "ember";
document.body.className = silver ? "ember silver " + (style === "framed" ? "framed" : "full") : look;
const cover = '<img class="logo" src="../public/media/dystekt-logo.svg" alt="Dystekt">';
const track = music.tracks[0];
audio.src = "../public" + track.file;
const player = `<div class="transport">
  <button class="play" aria-label="Play Sneak Peek">${icon("play")}</button>
  <a class="record-link" href="#/music">${track.name}</a>
  <div class="wave"><input type="range" min="0" max="85" step="0.1" value="0" aria-label="Seek through Sneak Peek"></div>
  <span class="clock">1:25</span>
</div>`;
const mini = `<div class="dock" hidden>${player}<button class="stop" aria-label="Close player">${icon("x")}</button></div>`;
const routeOf = show => "#/gigs/" + show.date;
const table = document.createElement("template");
table.innerHTML = pages["/gigs"];
const upcoming = [...table.content.querySelectorAll("#upcoming time")].map(time =>
  shows.find(item => item.date === time.dateTime));
const poster = show => `<a class="bill-art" href="${routeOf(show)}"><img src="../public${show.image}" alt="${show.title} flyer"></a>`;
const tickets = show => show.ticket
  ? `<a class="tickets" target="_blank" rel="noopener noreferrer" href="${show.ticket}">Tickets ${icon("arrow-up-right")}</a>`
  : "";
const allShows = `<a class="action show-link" href="#/gigs">All gigs ${icon("arrow-right")}</a>`;
const clock = seconds => Math.floor(seconds/60) + ":" + String(Math.floor(seconds%60)).padStart(2, "0");
const month = date => new Date(date + "T12:00:00").toLocaleString("en-GB", {month:"short"});
const motion = `<div class="vinyl" aria-hidden="true"><div class="label">${cover}</div></div>`;

function dates() {
  if (!upcoming.length) return allShows;
  return `<section class="dates wrap"><div class="date-heading"><h2>Upcoming shows</h2>${allShows}</div>
    ${upcoming.map(show => `<article>
      <time datetime="${show.date}"><b>${show.date.slice(-2)}</b> ${month(show.date)} ${show.date.slice(0,4)}</time>
      ${poster(show)}
      <div><h3><a href="${routeOf(show)}">${show.venue.city} · ${show.venue.name}</a></h3>
      <p>${show.title}</p></div>
      <p class="doors">Doors ${show.doors} <span>Start ${show.start}</span></p>
      <a class="action" href="${routeOf(show)}">Details ${icon("arrow-right")}</a>${tickets(show)}
    </article>`).join("")}</section>`;
}

function sleeve() {
  const box = find(".sleeve");
  box.classList.add("jacket");
  box.insertAdjacentHTML("beforebegin", '<div class="pressing">' + motion + '</div>');
  find(".pressing").append(box);
  const showPhoto = document.createElement("button");
  showPhoto.className = "view-photo";
  showPhoto.setAttribute("aria-label", "View full band photograph");
  showPhoto.innerHTML = '<span class="zoom-icon">' + icon("zoom-in") + '</span>';
  box.append(showPhoto);
}

function arrangeHome() {
  const first = upcoming[0];
  const hero = find(".hero");
  const byline = find(".byline");
  const open = find(".hero-cta");
  const next = find(".next");
  const title = find(".hero-copy h1");
  const photo = find(".portrait img");
  if (look === "current") return;

  if (look === "blue") {
    const record = document.createElement("section");
    record.className = "record wrap";
    record.innerHTML = `<div class="sleeve">${photo.outerHTML}${cover}</div>
      <div class="track"><h1><a href="#/music">${track.name}</a></h1>
      <p class="release">${track.artist} &nbsp; / &nbsp; ${music.release}</p>
      ${player}
      <div class="listen-links"><a class="action" href="#/music">Track details ${icon("arrow-right")}</a>
      <a class="action" href="../public${track.file}" download>${icon("download")} Download FLAC</a></div></div>`;
    hero.replaceWith(record);
    sleeve();
    next?.remove();
    record.insertAdjacentHTML("afterend", dates());
    find(".band section").append(byline);
    return;
  }
  if (first && next) {
    find(".next-label").insertAdjacentHTML("afterend", poster(first));
    const action = find(".next .action");
    action.innerHTML = 'Show details ' + icon("arrow-right");
    action.insertAdjacentHTML("afterend", tickets(first));
  }
  if (look === "ember") {
    photo.sizes = "100vw";
    find(".band section").append(byline);
    open.outerHTML = player;
    title.insertAdjacentHTML("afterend", '<a href="#/gigs" class="live-link">Upcoming shows ' + icon("arrow-right") + '</a>');
  }
  if (look === "overprint") {
    photo.sizes = "(max-width:760px) 100vw, 64vw";
    open.innerHTML = `<button type="button" class="button listen">${icon("play")} <span>Play Sneak Peek</span></button>
      <a class="action" href="#/gigs">Upcoming shows ${icon("arrow-down")}</a>`;
  }
}

function decorate(route) {
  const nav = find("#primary-navigation");
  nav.querySelectorAll("a").forEach(link => {
    link.removeAttribute("aria-current");
    if (link.hash === "#" + (route.startsWith("/gigs/") ? "/gigs" : route)) {
      link.setAttribute("aria-current","page");
    }
  });
  if (look === "blue") {
    const split = document.createElement("nav");
    split.className = "second";
    split.setAttribute("aria-label", "More pages");
    split.append(...[...nav.children].slice(3));
    const brand = find(".brand");
    nav.after(brand);
    brand.after(split);
    find(".toggle").removeAttribute("aria-controls");
  }
  if (route === "/") arrangeHome();
  if (route === "/music") {
    find(".audio-player").innerHTML = player;
    if (look === "blue") sleeve();
  }
  if (look !== "current") {
    const mast = find(".mast");
    if (mast) mast.classList.add("custom");
    const rows = shell.querySelectorAll(".gig-row");
    rows.forEach(row => {
      const show = shows.find(g => g.date === find("time",row).dateTime);
      if (look === "overprint") find("time",row).insertAdjacentHTML("beforeend", `<small>${show.venue.city}</small>`);
    });
  }
}

let interval;
function render() {
  clearInterval(interval);
  if (zoom.open) zoom.close();
  if (audio.parentElement !== document.body) {
    audio.hidden = true;
    audio.controls = false;
    document.body.append(audio);
  }
  const key = location.hash.slice(1) || "/";
  const route = Object.hasOwn(pages,key) ? key : "/404";
  shell.innerHTML = header + pages[route] + footer + mini;
  decorate(route);
  if (silver) window.arrangeSilver({ route, audio, find, icon, pages, shows });
  const title = find("main h1")?.textContent || "Band";
  document.title = "Dystekt — " + title;
  document.body.classList.toggle("front", route === "/");
  updateTransport();
  window.scrollTo({ top: 0, behavior: "instant" });
  if (route === "/404") {
    let count = 5;
    interval = setInterval(() => {
      find("#redirect-countdown").textContent = String(--count);
      if (!count) location.replace("#/");
    }, 1000);
  }
  if (parent !== window) parent.postMessage({ page:route }, "*");
}
function updateTransport() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 85;
  const timing = find(".audio-player .timing");
  if (timing) {
    timing.firstElementChild.textContent = clock(audio.currentTime);
    timing.lastElementChild.textContent = clock(duration);
  }
  shell.querySelectorAll(".transport").forEach(block => {
    const input = find("input", block);
    input.max = duration;
    input.value = audio.currentTime;
    input.setAttribute("aria-valuetext",clock(audio.currentTime));
    input.parentElement.style.setProperty("--pos", 100*audio.currentTime/duration + "%");
    find(".clock",block).textContent = clock(audio.currentTime > 0 ? audio.currentTime : duration);
  });
  const playing = !audio.paused;
  document.body.classList.toggle("playing",playing);
  shell.querySelectorAll(".play, .listen").forEach(button => {
    const label = (playing ? "Pause" : "Play") + " " + track.name;
    if (button.getAttribute("aria-label") === label) return;
    button.setAttribute("aria-label", label);
    button.innerHTML = icon(playing ? "pause" : "play") +
      (button.matches(".listen") ? "<span>" + label + "</span>" : "");
  });
  const docked = !find("main .transport") && (playing || (audio.currentTime > 0 && !audio.ended));
  find(".dock").hidden = !docked;
  document.body.classList.toggle("docked", docked);
}
function menu(open) {
  const bar = find(".bar");
  bar.classList.toggle("open", open);
  const toggle = find(".toggle");
  toggle.setAttribute("aria-expanded",open);
  toggle.innerHTML = open ? "Close " + icon("x") : "Menu " + icon("menu");
}
function enlarge(btn) {
  const trigger = btn.matches(".flyer") ? find("img",btn) : null;
  const show = trigger && shows.find(g => trigger.getAttribute("src").endsWith(g.image));
  const img = find("img",zoom);
  img.src = "../public" + (show?.flyer || "/media/dystekt-band.jpg");
  img.alt = trigger ? trigger.alt : "Dystekt band photograph";
  zoom.setAttribute("aria-label",img.alt);
  zoom.showModal();
}
find("button",zoom).innerHTML = icon("x");
zoom.querySelectorAll("button").forEach(btn => btn.onclick = () => zoom.close());
shell.addEventListener("input",event => {
  if (event.target.matches(".wave input")) audio.currentTime = Number(event.target.value);
});
shell.addEventListener("click",async event => {
  const button = event.target.closest("button");
  if (button?.matches(".toggle")) return menu(!find(".bar.open"));
  if (find(".bar.open")) menu(false);
  const link = event.target.closest("a");
  if (link && link.hash && link.getAttribute("href").startsWith("#")) {
    if (!link.hash.startsWith("#/")) {
      event.preventDefault();
      document.getElementById(link.hash.slice(1))?.scrollIntoView();
    } else if (link.hash === location.hash) window.scrollTo(0,0);
  }
  if (!button) return;
  if (button.matches(".flyer,.portrait,.view-photo")) return enlarge(button);
  if (button.matches(".stop")) {
    audio.pause();
    audio.currentTime = 0;
    updateTransport();
  }
  if (button.matches(".listen,.play")) {
    if (audio.paused) {
      try { await audio.play(); }
      catch { button.closest(".transport,.hero-cta").append("Playback unavailable. Download the FLAC from Music."); }
    } else audio.pause();
  }
  if (button.matches(".mail button")) {
    const status = find("#copy-status");
    try {
      await navigator.clipboard.writeText(find(".mail a").textContent.trim());
      status.textContent = "Copied";
    } catch {
      window.getSelection().selectAllChildren(find(".mail a"));
      status.textContent = "Email selected";
    }
    setTimeout(() => { status.textContent = ""; },2500);
  }
});
document.addEventListener("keydown",event => {
  if (event.key === "Escape" && find(".bar.open")) {
    menu(false);
    find(".toggle").focus();
  }
});
window.addEventListener("message",event => {
  if (event.origin !== "https://www.instagram.com" || !event.source) return;
  const iframe = [...shell.querySelectorAll(".instagram-embed")].find(el => el.contentWindow === event.source);
  if (!iframe) return;
  let message;
  try { message = typeof event.data === "string" ? JSON.parse(event.data) : event.data; }
  catch { return; }
  const height = message?.details?.height;
  if (message?.type === "MEASURE" && Number.isFinite(height) && height >= 200 && height <= 3000) {
    iframe.style.height = Math.ceil(height) + "px";
  }
});
["loadedmetadata","play","pause","timeupdate","ended"].forEach(event => audio.addEventListener(event,updateTransport));
window.addEventListener("hashchange",render);
render();
