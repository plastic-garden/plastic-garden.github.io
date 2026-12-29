"use strict";
const $ = (id) => document.getElementById(id);
const LYRICS_VISIBLE_COUNT = 5;
const OTHER_VISIBLE_COUNT = 5;
const INITIAL_YOUTUBE_COUNT = 5;
const str = (value) => typeof value === "string" ? value.trim() : "";
function el(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}
function safeUrl(value) {
  try {
    const url = new URL(str(value));
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch { return null; }
}
function link(label, value) {
  const url = safeUrl(value);
  if (!url) return null;
  const a = el("a", "", label);
  a.href = url.href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}
function youtubeId(value) {
  const raw = str(value);
  if (/^[\w-]{11}$/.test(raw)) return raw;
  const url = safeUrl(raw);
  if (!url) return "";
  let id = "";
  if (url.hostname === "youtu.be") id = url.pathname.split("/")[1];
  if (["www.youtube.com", "youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
    id = url.pathname === "/watch" ? url.searchParams.get("v") : /^\/(?:embed|shorts|live)\/([\w-]{11})\/?$/.exec(url.pathname)?.[1];
  }
  return /^[\w-]{11}$/.test(id || "") ? id : "";
}
function youtubePlaylistId(value) {
  const url = safeUrl(value);
  if (!url || !["youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) return "";
  if (!["/playlist", "/embed/videoseries"].includes(url.pathname.replace(/\/$/, ""))) return "";
  const id = url.searchParams.get("list") || "";
  return /^[A-Za-z0-9_-]{2,150}$/.test(id) ? id : "";
}
function video(id, title, playlist = false, connectInitially = false) {
  const wrapper = el("div", "video");
  wrapper.dataset.videoId = id;
  wrapper.dataset.playlist = String(playlist);
  wrapper.dataset.videoTitle = title;
  function connect(autoplay) {
    const frame = el("iframe");
    frame.title = title + " — YouTube";
    frame.loading = "eager";
    const autoplayParam = autoplay ? "1" : "0";
    frame.src = playlist
      ? "https://www.youtube-nocookie.com/embed/videoseries?listType=playlist&list=" + encodeURIComponent(id) + "&autoplay=" + autoplayParam
      : "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=" + autoplayParam;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    wrapper.replaceChildren(frame);
    if (autoplay) frame.focus();
  }
  if (connectInitially) {
    connect(false);
    return wrapper;
  }
  const button = el("button");
  button.type = "button";
  button.setAttribute("aria-label", title + " をYouTubeで再生");
  const icon = el("span", "play"); icon.setAttribute("aria-hidden", "true");
  button.append(icon, el("span", "", playlist ? "YouTube アルバム・再生リストを再生" : "YouTube 動画を再生"), el("small", "", "クリックするとYouTubeに接続します"));
  button.addEventListener("click", () => connect(true));
  wrapper.append(button);
  return wrapper;
}
function renderReleaseDetails(article, item) {
  const tracks = (Array.isArray(item.tracks) ? item.tracks : [])
    .map(track => typeof track === "string" ? {title: track} : track)
    .filter(track => track && str(track.title));
  const staff = (Array.isArray(item.staff) ? item.staff : [])
    .map(person => typeof person === "string" ? {name: person} : person)
    .filter(person => person && str(person.name));
  if (!tracks.length && !staff.length) return;
  const group = el("div", "release-details");
  if (tracks.length) {
    const disclosure = el("details");
    disclosure.append(el("summary", "", "Track List（" + tracks.length + "曲）"));
    const list = el("ol", "track-list");
    for (const track of tracks) {
      const row = el("li");
      row.append(el("span", "track-title", str(track.title)));
      if (str(track.credit)) row.append(el("span", "track-credit", str(track.credit)));
      list.append(row);
    }
    disclosure.append(list);
    group.append(disclosure);
  }
  if (staff.length) {
    const disclosure = el("details");
    disclosure.append(el("summary", "", "Staff"));
    const list = el("ul", "staff-list");
    for (const person of staff) {
      const row = el("li");
      if (str(person.role)) row.append(el("span", "staff-role", str(person.role)));
      row.append(el("span", "staff-name", str(person.name)));
      list.append(row);
    }
    disclosure.append(list);
    group.append(disclosure);
  }
  article.append(group);
}
function renderWorks(target, items) {
  const container = $(target);
  container.replaceChildren();
  const sorted = (Array.isArray(items) ? items : []).filter(item => item && str(item.title))
    .sort((a,b) => str(b.date).localeCompare(str(a.date)));
  if (!sorted.length) { container.append(el("p","notice","掲載作品は準備中です。")); return; }
  const visibleCount = target === "lyrics" ? LYRICS_VISIBLE_COUNT : target === "other" ? OTHER_VISIBLE_COUNT : Infinity;
  const hasMore = sorted.length > visibleCount;
  const older = hasMore ? el("div", "older-works") : null;
  if (older) { older.id = target + "-older"; older.hidden = true; }
  for (const [index, item] of sorted.entries()) {
    const article = el("article","work");
    if (str(item.date)) {
      const date = el("time","",str(item.date).replaceAll("-", "."));
      if (/^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(item.date)) date.dateTime = item.date;
      article.append(date);
    }
    article.append(el("h3","",str(item.title)));
    const metadata = [item.circle, item.album, item.credit].map(str).filter(Boolean).join(" / ");
    if (metadata) article.append(el("p","metadata",metadata));
    if (str(item.description)) article.append(el("p","description",str(item.description)));
    const playlist = youtubePlaylistId(item.youtube);
    const id = playlist || youtubeId(item.youtube);
    const connectInitially = (target === "lyrics" || target === "releases")
      && index < INITIAL_YOUTUBE_COUNT && index < visibleCount;
    if (id) article.append(video(id,str(item.title),Boolean(playlist),connectInitially));
    const links = el("div","links");
    if (playlist) links.append(link("YouTube（アルバム・再生リスト）", "https://www.youtube.com/playlist?list=" + encodeURIComponent(playlist)));
    else if (id) links.append(link("YouTube", "https://www.youtube.com/watch?v=" + id));
    if (target === "releases") {
      const booth = link("BOOTHで購入", item.boothUrl);
      if (booth) { booth.className = "purchase-link"; links.prepend(booth); }
    }
    const primary = link(str(item.urlLabel) || "作品公式サイト",item.url);
    if (primary) links.append(primary);
    if (Array.isArray(item.links)) for (const itemLink of item.links) {
      const a = itemLink && link(str(itemLink.label) || "作品詳細",itemLink.url); if (a) links.append(a);
    }
    if (links.childElementCount) article.append(links);
    if (target === "releases") renderReleaseDetails(article, item);
    const destination = older && index >= visibleCount ? older : container;
    destination.append(article);
  }
  if (older) {
    const remaining = sorted.length - visibleCount;
    const controls = el("div", "more-controls");
    const toggle = el("button", "more-toggle");
    toggle.type = "button";
    toggle.setAttribute("aria-controls", older.id);
    const label = el("span", "more-label", "View More");
    const count = el("span", "more-count", "（残り" + remaining + "件）");
    const chevron = el("span", "more-chevron");
    chevron.setAttribute("aria-hidden", "true");
    toggle.append(label, count, chevron);
    function update(expanded) {
      older.hidden = !expanded;
      toggle.setAttribute("aria-expanded", String(expanded));
      label.textContent = expanded ? "View Less" : "View More";
      count.hidden = expanded;
      if (!expanded) {
        for (const wrapper of older.querySelectorAll(".video")) {
          if (wrapper.querySelector("iframe")) {
            wrapper.replaceWith(video(wrapper.dataset.videoId, wrapper.dataset.videoTitle, wrapper.dataset.playlist === "true"));
          }
        }
      }
    }
    update(false);
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      update(!expanded);
      if (expanded) toggle.scrollIntoView({block:"nearest", behavior:"auto"});
      else {
        const heading = older.querySelector("h3");
        if (heading) {
          heading.tabIndex = -1;
          heading.focus({preventScroll:true});
          heading.scrollIntoView({block:"nearest", behavior:"auto"});
        }
      }
    });
    controls.append(toggle);
    container.append(older, controls);
  }
}
function renderProfile(data) {
  $("intro").textContent = str(data.intro);
  $("contact-text").textContent = str(data.contactText);
  const links = $("contact-links");
  if (str(data.emailDisplay)) {
    links.append(el("span","",str(data.emailDisplay)));
    if (str(data.emailNote)) links.append(el("span","email-note",str(data.emailNote)));
  }
 const form = link("お問い合わせフォーム", data.formUrl);
  if (form) links.append(form);

  const x = safeUrl(data.xUrl);
  if (x) {
    const profile = ["x.com", "www.x.com", "twitter.com", "www.twitter.com", "mobile.twitter.com"].includes(x.hostname)
      ? /^\/([A-Za-z0-9_]{1,15})\/?$/.exec(x.pathname) : null;
    const reserved = ["home", "explore", "search", "i", "intent", "share", "settings", "messages", "notifications", "login", "signup", "compose", "hashtag"];
    if (profile && !reserved.includes(profile[1].toLowerCase())) {
      const row = el("span");
      row.append(el("strong", "", "X"), "　", link("@" + profile[1], x.href));
      links.append(row);
    } else {
      links.append(link("X", x.href));
    }
  }
  if (links.childElementCount) {
    $("contact").hidden = false;
    $("contact-nav").hidden = false;
    $("fixed-contact-nav").hidden = false;
  }
}
async function readJson(name) {
  const response = await fetch(name,{credentials:"same-origin"});
  if (!response.ok) throw Error(name + ": " + response.status);
  return response.json();
}
readJson("works.json").then(data => {
  renderWorks("lyrics",data.lyrics);
  renderWorks("releases",data.releases);
  renderWorks("other",data.other);
}).catch(() => {
  for (const id of ["lyrics","releases","other"]) $(id).replaceChildren(el("p","notice","作品情報を読み込めませんでした。再読み込みしてください。"));
});
readJson("profile.json").then(renderProfile).catch(() => {});
const flower = document.querySelector(".flower-toggle");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function syncMotion() {
  flower.disabled = reduced.matches;
  flower.setAttribute("aria-label", reduced.matches ? "花の回転は停止しています" : flower.getAttribute("aria-pressed") === "true" ? "花の回転を再開" : "花の回転を停止");
}
flower.addEventListener("click", () => {
  flower.setAttribute("aria-pressed", String(flower.getAttribute("aria-pressed") !== "true"));
  syncMotion();
});
reduced.addEventListener("change",syncMotion);
syncMotion();

// Keep the original header in the document flow to avoid layout jumps.
const originalNav = document.querySelector(".site-nav");
const fixedNav = $("fixed-nav");
const backToTop = $("back-to-top");
let scrollFrame = null;
function syncFloatingControls() {
  scrollFrame = null;
  const pastNav = originalNav.getBoundingClientRect().bottom <= 0;
  fixedNav.classList.toggle("is-visible", pastNav);
  backToTop.classList.toggle("is-visible", pastNav);
}
function scheduleFloatingControls() {
  if (scrollFrame === null) scrollFrame = requestAnimationFrame(syncFloatingControls);
}
window.addEventListener("scroll", scheduleFloatingControls, {passive:true});
window.addEventListener("resize", scheduleFloatingControls);
window.addEventListener("pageshow", scheduleFloatingControls);
if ("ResizeObserver" in window) {
  const headerObserver = new ResizeObserver(scheduleFloatingControls);
  headerObserver.observe($("top"));
}
function returnToTop(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  $("top").focus({preventScroll:true});
  // Remove an old section hash without adding an unnecessary history entry.
  if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
  window.scrollTo({top:0, behavior:reduced.matches ? "instant" : "smooth"});
}
backToTop.addEventListener("click", returnToTop);
const fixedHome = document.querySelector(".fixed-home");
if (fixedHome) fixedHome.addEventListener("click", returnToTop);
syncFloatingControls();
