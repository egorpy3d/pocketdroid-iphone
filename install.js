const install = document.getElementById("install");
const note = document.getElementById("install-note");
const deliveryOrigin = document.querySelector('meta[name="delivery-origin"]')?.content;
const previousOrigin = document.querySelector('meta[name="previous-delivery-origin"]')?.content;
const retry = document.getElementById("install-retry");
let pending;

async function updateInstallLink() {
  pending?.abort();
  pending = undefined;
  install.removeAttribute("href");
  install.setAttribute("aria-disabled", "true");
  retry.hidden = true;
  note.textContent = "Открой персональную ссылку на установку в Safari на зарегистрированном iPhone.";

  const value = new URLSearchParams(location.hash.slice(1)).get("manifest");
  if (!value) return;
  let manifest;
  try {
    manifest = new URL(value);
  } catch {
    note.textContent = "Ссылка установки повреждена. Открой её заново.";
    return;
  }
  if (manifest.protocol !== "https:" || manifest.username || manifest.password
      || !/^\/mobile\/[a-f0-9]{64}\/manifest(?:-v[23])?\.plist$/.test(manifest.pathname)
      || ![deliveryOrigin, previousOrigin].includes(manifest.origin) || manifest.search || manifest.hash) {
    note.textContent = "Эта ссылка не ведёт к сборке PocketDroid.";
    return;
  }

  manifest = new URL(manifest.pathname.replace(/manifest(?:-v[23])?\.plist$/, "manifest-v3.plist"), deliveryOrigin);
  const request = new AbortController();
  pending = request;
  note.textContent = "Проверяю, доступна ли сборка…";
  const timeout = window.setTimeout(() => request.abort(), 9000);
  try {
    const response = await fetch(manifest, { method: "HEAD", credentials: "omit", cache: "no-store", signal: request.signal });
    if (!response.ok || !response.headers.get("Content-Type")?.includes("text/xml")) throw new Error("Unavailable manifest");
  } catch {
    if (pending === request) {
      note.textContent = "Сборка сейчас недоступна. Проверь соединение и попробуй ещё раз.";
      retry.hidden = false;
    }
    return;
  } finally {
    window.clearTimeout(timeout);
  }
  if (pending !== request) return;
  install.href = "itms-services://?" + new URLSearchParams({ action: "download-manifest", url: manifest.href });
  install.removeAttribute("aria-disabled");
  note.textContent = "Нажми кнопку в Safari на своём iPhone и подтверди установку. После загрузки PocketDroid появится на экране «Домой».";
}

updateInstallLink();
window.addEventListener("hashchange", updateInstallLink);
retry.addEventListener("click", updateInstallLink);
