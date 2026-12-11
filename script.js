const listEl   = document.getElementById("proxy-list");
const viewer   = document.getElementById("viewer");
const frame    = document.getElementById("frame");
const closeBtn = document.getElementById("close-btn");
const info     = document.getElementById("info");
const infoTitle = document.getElementById("info-title");
const infoDesc  = document.getElementById("info-desc");
const infoLinks = document.getElementById("info-links");
const reopenBtn = document.getElementById("reopen");
const backBtn   = document.getElementById("back");

let current = null;

// Build the homepage list
PROXIES.forEach((proxy) => {
  const li = document.createElement("li");
  const btn = document.createElement("button");
  btn.className = "proxy-btn";
  btn.textContent = proxy.name;
  btn.addEventListener("click", () => openProxy(proxy));
  li.appendChild(btn);
  listEl.appendChild(li);
});

// Open the proxy in a full screen iframe (must run from a click)
function openProxy(proxy) {
  current = proxy;
  info.hidden = true;
  frame.src = proxy.urls[0];
  viewer.hidden = false;
  document.body.classList.add("locked");

  const req = viewer.requestFullscreen || viewer.webkitRequestFullscreen;
  if (req) {
    // Some browsers return a promise, some do not
    const result = req.call(viewer);
    if (result && result.catch) result.catch(() => {}); // overlay still covers the page
  }
}

// Close the viewer and show the info panel
function closeViewer() {
  if (viewer.hidden) return;
  viewer.hidden = true;
  frame.src = "about:blank";
  document.body.classList.remove("locked");
  showInfo(current);
}

function showInfo(proxy) {
  if (!proxy) return;
  infoTitle.textContent = proxy.name;
  infoDesc.textContent = proxy.description;
  infoLinks.innerHTML = "";
  proxy.urls.forEach((url, i) => {
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = proxy.urls.length > 1
      ? "Official link " + (i + 1) + ": " + url.replace("https://", "")
      : "Official link: " + url.replace("https://", "");
    infoLinks.appendChild(a);
  });
  info.hidden = false;
  reopenBtn.focus();
}

// Pressing Esc leaves browser full screen -> show info
function onFullscreenChange() {
  const fs = document.fullscreenElement || document.webkitFullscreenElement;
  if (!fs) closeViewer();
}
document.addEventListener("fullscreenchange", onFullscreenChange);
document.addEventListener("webkitfullscreenchange", onFullscreenChange);

// Fallback exit button (needed on browsers without Fullscreen API, like iPhone Safari)
closeBtn.addEventListener("click", () => {
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen();
  } else {
    closeViewer();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !viewer.hidden && !document.fullscreenElement) closeViewer();
});

reopenBtn.addEventListener("click", () => openProxy(current));
backBtn.addEventListener("click", () => { info.hidden = true; });
