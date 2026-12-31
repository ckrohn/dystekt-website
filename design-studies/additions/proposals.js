const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const id = location.search.slice(1);
const page = all("main").find(el => el.id === id) || $("#archive");
page.hidden = false;
for (const link of all(".bar nav a")) {
  if (link.hash === "#" + page.id) link.setAttribute("aria-current", "page");
}

const icons = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  directions: '<path d="M12 2 22 12 12 22 2 12Z M9 15v-4h7m-2-2 2 2-2 2"/>',
  link: '<path d="M10 14l4-4M7 10l-3 3a5 5 0 0 0 7 7l3-3M10 7l3-3a5 5 0 0 1 7 7l-3 3"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  play: '<path d="M6 4v16l14-8Z"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  back: '<path d="M3 12h18M10 5l-7 7 7 7"/>',
  close: '<path d="M5 5l14 14m0-14L5 19"/>',
  expand: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  repeat: '<path d="M3 11V8a3 3 0 0 1 3-3h14m-3-3 3 3-3 3m4 5v3a3 3 0 0 1-3 3H4m3-3-3 3 3 3"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" class="lucide-' + name + '">' + icons[name] + '</svg>';
for (const i of all("[data-icon]")) i.outerHTML = icon(i.dataset.icon);

const menu = $(".toggle");
const defaultMenu = menu.innerHTML;
menu.onclick = () => {
  const open = $(".bar").classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
  menu.innerHTML = open ? "Close" + icon("close") : defaultMenu;
};
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && $(".bar.open")) {
    menu.click();
    menu.focus();
  }
});

let timer;
function message(text) {
  const notice = $("#message");
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => { notice.hidden = true; }, 2400);
}

for (const b of all("[data-copy]")) {
  b.onclick = async () => {
    const bio = b.dataset.copy === "bio";
    const text = bio ? $(".copydesk p:not([hidden])").textContent : b.dataset.copy;
    try {
      await navigator.clipboard.writeText(text);
      message(bio ? "Bio copied" : "Show link copied");
    } catch {
      window.prompt("Copy the text below", text);
    }
  };
}

function select(group, button) {
  for (const b of all(group)) b.setAttribute("aria-pressed", String(b === button));
}
for (const attr of ["view", "lang"]) {
  const group = "[data-" + attr + "]";
  const choices = all(group);
  choices.forEach(button => button.onclick = () => {
    select(group, button);
    choices.forEach(b => { document.getElementById(b.dataset[attr]).hidden = b !== button; });
  });
}

const viewer = $("#viewer");
let gallery = [];
let current = 0;
function display(index) {
  current = (index + gallery.length) % gallery.length;
  const item = gallery[current];
  const desc = item.querySelector("img").alt;
  $("#viewer img").src = item.dataset.img;
  $("#viewer img").alt = desc;
  $("#viewer figcaption").textContent = desc + (gallery.length > 1 ? "  ·  " + (current + 1) + " / " + gallery.length : "");
  $(".prev").hidden = $(".next-photo").hidden = gallery.length === 1;
}
for (const button of all("[data-img]")) {
  button.onclick = () => {
    gallery = all("[data-img]").filter(el => el.offsetWidth);
    display(gallery.indexOf(button));
    viewer.showModal();
  };
}
$(".close").onclick = () => viewer.close();
viewer.onclick = event => { if (event.target === viewer) viewer.close(); };
$(".prev").onclick = () => display(current - 1);
$(".next-photo").onclick = () => display(current + 1);
viewer.onkeydown = event => {
  if (event.key === "ArrowLeft") display(current - 1);
  if (event.key === "ArrowRight") display(current + 1);
};
let touch;
viewer.ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0].clientX : null; };
viewer.ontouchend = e => {
  if (touch === null) return;
  const distance = touch - e.changedTouches[0].clientX;
  if (Math.abs(distance) > 50) display(current + Math.sign(distance));
  touch = null;
};

$("form").onsubmit = event => {
  event.preventDefault();
  event.target.reset();
  event.target.hidden = true;
  $(".receipt").hidden = false;
};

const button = page.querySelector(".play");
if (button) {
  const audio = $("#audio").content.firstElementChild.cloneNode(true);
  document.body.append(audio);
  const isPractice = page.id === "play";
  const seek = $("#seek");
  const start = $("#start");
  const end = $("#end");
  const loop = $("#loop");
  const strip = $(".strip");
  const duration = Number(seek.max);
  const from = () => start.valueAsNumber;
  const to = () => end.valueAsNumber;
  let active = isPractice;
  let frame;

  function stamp(t) {
    return Math.floor(t/60) + ":" + String(Math.floor(t%60)).padStart(2,"0");
  }
  function update() {
    if (!isPractice) return;
    if (active && !audio.paused && audio.currentTime >= to()) audio.currentTime = from();
    seek.value = audio.currentTime;
    $(".counter span").textContent = stamp(audio.currentTime);
    strip.style.setProperty("--time", Math.min(100,audio.currentTime/duration*100) + "%");
  }
  function tick() {
    update();
    if (!audio.paused) frame = requestAnimationFrame(tick);
  }
  function showState() {
    button.setAttribute("aria-label", (audio.paused ? "Play" : "Pause") + " Sneak Peek");
    button.innerHTML = icon(audio.paused ? "play" : "pause");
    cancelAnimationFrame(frame);
    if (isPractice) tick();
  }
  audio.onplay = audio.onpause = showState;
  audio.ontimeupdate = update;
  button.onclick = () => {
    if (!audio.paused) return audio.pause();
    if (active && (audio.currentTime < from() || audio.currentTime >= to())) audio.currentTime = from();
    audio.play().catch(() => message("Playback unavailable. Open the FLAC in a compatible player."));
  };

  function setLoop(value) {
    active = value;
    strip.classList.toggle("off", !active);
    loop.setAttribute("aria-pressed",String(active));
    $("#loop span").textContent = active ? "Loop on" : "Loop off";
    $("output").textContent = active ? stamp(from()) + " – " + stamp(to()) : "Full track";
    if (active && (audio.currentTime < from() || audio.currentTime >= to())) audio.currentTime = from();
    update();
  }
  loop.onclick = () => setLoop(!active);
  seek.oninput = () => {
    audio.currentTime = seek.valueAsNumber;
    if (active && (audio.currentTime < from() || audio.currentTime >= to())) setLoop(false);
    update();
  };
  function mark() {
    strip.style.setProperty("--a", from()/duration*100 + "%");
    strip.style.setProperty("--b", to()/duration*100 + "%");
    setLoop(true);
  }
  start.oninput = () => {
    start.value = Math.min(from(),to()-1);
    audio.currentTime = from();
    mark();
  };
  end.oninput = () => {
    end.value = Math.max(to(),from()+1);
    mark();
  };
  for (const speed of all("[data-speed]")) {
    speed.onclick = () => {
      audio.playbackRate = Number(speed.dataset.speed);
      select("[data-speed]", speed);
    };
  }
  $("#reset").onclick = () => {
    start.value = 16;
    end.value = 32;
    $('[data-speed="1"]').click();
    mark();
    audio.currentTime = from();
    update();
  };
  if (isPractice) mark();
}
