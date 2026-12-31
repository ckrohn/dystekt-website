// The Ember comparison uses this layout only for Silver and Framed.
window.arrangeSilver = function ({ route, audio, find, icon, pages, shows }) {
  const all = selector => [...document.querySelectorAll(selector)];
  const template = document.createElement("template");
  template.innerHTML = pages["/"];
  const photo = find(".portrait img", template.content);
  const day = iso => new Date(iso + "T12:00:00").toLocaleDateString("en-GB", {weekday:"long"});

  function photoButton(size) {
    const button = document.createElement("button");
    button.className = "preview view-photo";
    button.type = "button";
    button.setAttribute("aria-label", "View full band photograph");
    button.setAttribute("aria-haspopup", "dialog");
    photo.sizes = "(max-width:760px) 100vw, " + size;
    button.append(photo);
    button.insertAdjacentHTML("beforeend", '<span class="zoom-icon">' + icon("zoom-in") + '</span>');
    return button;
  }

  if (route === "/gigs") {
    all("#upcoming .gig-row").forEach(row => {
      const stamp = find("time",row);
      stamp.insertAdjacentHTML("beforeend","<em>" + day(stamp.dateTime) + "</em>");
      find(".flyer img",row).sizes = "(max-width:760px) 32vw, (max-width:1179px) 26vw, 18vw";
    });
  }
  if (route.startsWith("/gigs/")) {
    const date = find(".event-date");
    date.textContent = day(date.dateTime) + ", " + date.textContent;
    const videos = document.createElement("template");
    videos.innerHTML = pages["/videos"];
    const eventLink = find('a[href="#' + route + '"]', videos.content);
    if (eventLink) {
      const video = find("a",eventLink.closest("article")).cloneNode(false);
      video.className = "action";
      video.innerHTML = icon("play") + " Watch on YouTube " + icon("arrow-up-right");
      find(".gig-actions").prepend(video);
    }
    const show = find(".show");
    show.append(find(".flyer"));
    find(".flyer img").sizes = "(max-width:760px) min(74vw,320px), min(36vw,460px)";
  }

  if (route === "/music") {
    const player = find(".audio-player");
    const sleeve = find(".sleeve");
    const button = photoButton("54vw");
    button.append(find(".logo",sleeve));
    sleeve.replaceWith(button);
    player.insertAdjacentHTML("beforeend", '<div class="timing"><span>0:00</span><button type="button">Use browser controls</button><span>1:25</span></div>');
    const switcher = find(".timing button");
    switcher.onclick = () => {
      const native = audio.hidden;
      if (native && audio.parentElement !== player) {
        const resume = !audio.paused;
        player.prepend(audio);
        if (resume) audio.play().catch(() => {});
      }
      audio.setAttribute("aria-label", "Dystekt – Sneak Peek");
      audio.hidden = !native;
      audio.controls = native;
      find(".transport",player).hidden = native;
      switcher.textContent = native ? "Use waveform" : "Use browser controls";
    };
  }
  if (route === "/videos") {
    all(".video").forEach(article => {
      const baseline = find(".video-baseline",article);
      const event = shows.find(show => show.date === find("time",baseline).dateTime);
      const title = find("h2",article);
      if (event) {
        title.insertAdjacentHTML("afterend", '<p class="venue">' + icon("map-pin") +
          event.venue.name + ' · ' + event.venue.city + '</p>');
      }
      const watch = find("a",article);
      const label = find("span",baseline);
      const actions = document.createElement("div");
      actions.className = "video-actions";
      const link = watch.cloneNode(false);
      link.className = "action";
      link.append(label);
      actions.append(link,find(".action",article));
      article.append(actions);
    });
  }
  if (route === "/instagram") {
    const entries = all(".instagram-post");
    const reels = entries.filter(entry => find("iframe",entry).src.includes("/reel/"));
    const posts = entries.filter(entry => !reels.includes(entry));
    const filters = document.createElement("div");
    filters.className = "filters";
    filters.setAttribute("role","group");
    filters.setAttribute("aria-label","Instagram post type");
    for (const [label, group] of [["All", entries], ["Posts", posts], ["Reels", reels]]) {
      const button = document.createElement("button");
      button.innerHTML = label + " <span>" + group.length + "</span>";
      button.setAttribute("aria-pressed", group === entries);
      button.onclick = () => {
        for (const b of filters.children) b.setAttribute("aria-pressed", b === button);
        for (const entry of entries) entry.hidden = !group.includes(entry);
      };
      filters.append(button);
    }
    const mast = find(".mast .wrap");
    const profile = find(".profile");
    mast.append(profile, photoButton("37vw"));
    find(".feed").prepend(filters);
  }

  if (route === "/downloads") {
    const [kit, rider] = all(".resources article");
    find(".file-icon",kit).replaceWith(photoButton("45vw"));
    const preview = document.createElement("a");
    preview.className = "preview diagram";
    preview.href = find(".button",rider).href;
    preview.target = "_blank";
    preview.rel = "noopener";
    preview.setAttribute("aria-label","Open the complete Dystekt tech rider in a new tab");
    preview.innerHTML = '<img src="stage-plot.png" alt="Dystekt stage plot from the technical rider"><span class="zoom-icon">' + icon("arrow-up-right") + '</span>';
    find(".file-icon",rider).replaceWith(preview);
    all(".resources article").forEach(article => {
      const bar = document.createElement("div");
      bar.className = "file-actions";
      bar.append(find(".button",article),find(".format",article));
      article.append(bar);
    });
  }
  if (route === "/contact") {
    const mast = find(".mast .wrap");
    find(".reach").classList.remove("wrap");
    mast.append(find(".reach"),photoButton("48vw"));
    all(".contact-card").forEach((card,i) => {
      const actions = document.createElement("div");
      actions.className = "enquire";
      actions.append(find(".button",card),find(i === 0 ? ".contact-files a:last-child" : ".contact-files a:first-child"));
      card.append(actions);
    });
    find(".contact-files").remove();
  }
};
