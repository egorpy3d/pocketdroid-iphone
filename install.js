const install = document.getElementById("install");
const note = document.getElementById("install-note");
const deliveryOrigin = document.querySelector('meta[name="delivery-origin"]')?.content;

function updateInstallLink() {
  install.removeAttribute("href");
  install.setAttribute("aria-disabled", "true");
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
      || !/^\/mobile\/[a-f0-9]{64}\/manifest\.plist$/.test(manifest.pathname)
      || manifest.origin !== deliveryOrigin || manifest.search || manifest.hash) {
    note.textContent = "Эта ссылка не ведёт к сборке PocketDroid.";
    return;
  }

  install.href = "itms-services://?" + new URLSearchParams({ action: "download-manifest", url: manifest.href });
  install.removeAttribute("aria-disabled");
  note.textContent = "Нажми кнопку в Safari на своём iPhone и подтверди установку. После загрузки PocketDroid появится на экране «Домой».";
}

updateInstallLink();
window.addEventListener("hashchange", updateInstallLink);
