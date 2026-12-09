const root = document.querySelector("#player-root");
const params = new URLSearchParams(location.search);
const screenId = params.get("screen") || "screen-01";

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("indoor-media-db", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("assets", { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getAsset(id) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("assets", "readonly");
    const req = tx.objectStore("assets").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function play() {
  const screens = read("indoor-screens", []);
  const media = read("indoor-media", []);
  const playlists = read("indoor-playlists", []);
  const screen = screens.find(item => item.id === screenId) || screens[0];
  const playlist = playlists.find(item => item.id === screen?.playlistId);
  const selected = (playlist?.items || []).map(id => media.find(item => item.id === id)).filter(Boolean);
  const item = selected[0] || media[0];

  if (!item) return;
  const asset = await getAsset(item.id).catch(() => null);
  if (!asset?.blob) return;

  root.innerHTML = '<video id="ad-video" autoplay muted playsinline></video><div class="player-status"><span></span> PLAYER ATIVO</div>';
  const video = document.querySelector("#ad-video");
  const queue = selected.length ? selected : [item];
  let currentIndex = 0;
  const playIndex = async (index) => {
    const next = await getAsset(queue[index].id).catch(() => null);
    if (!next?.blob) return;
    if (video.src.startsWith("blob:")) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(next.blob);
    video.play().catch(() => {});
  };
  video.src = URL.createObjectURL(asset.blob);
  video.loop = queue.length === 1;
  video.addEventListener("ended", async () => {
    currentIndex = (currentIndex + 1) % queue.length;
    await playIndex(currentIndex);
  });
  video.play().catch(() => {});
    }
  });
  video.play().catch(() => {
    root.insertAdjacentHTML("beforeend", '<div class="tap-to-play">Toque na tela para iniciar</div>');
    root.addEventListener("click", () => video.play().catch(() => {}), { once: true });
  });
}
play().catch(() => {});
