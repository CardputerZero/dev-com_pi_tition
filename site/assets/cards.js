// CardputerZero Store · ee589d84. Adapt only the link and locale context.
const state = {};
const APP_PERMISSIONS = [
  "camera", "microphone", "imu", "network", "additional_hardware", "background_service", "external_display"
];
function normalizeApp(app) {
  const author = app.author && typeof app.author === "object" ? app.author : {};
  return {
    ...app,
    share_code: String(app.share_code || "").trim().toUpperCase(),
    title: app.title || app.app_name || app.download?.package || "",
    categories: app.categories || [],
    author,
    locales: app.locales || {},
    i18n: app.i18n || {},
    published_at: app.published_at || "",
    updated_at: app.updated_at || "",
    source_repo: app.source_repo || app.source?.repository || "",
    review: app.review || { status: app.review_status || "approved" },
    download: app.download || {},
    permissions: Object.fromEntries(APP_PERMISSIONS.map((key) => [
      key, typeof app.permissions?.[key] === "boolean" ? app.permissions[key] : null
    ])),
    risk_flags: app.risk_flags || [],
    assets: {
      icon: app.assets?.icon || app.icon || "",
      screenshots: app.assets?.screenshots || app.screenshots || []
    }
  };
}

function renderAppCard(app, showUpdated = false) {
  const categoryBadges = app.categories.map((category) => badge(labelFor("categories", category), "category")).join("");
  const permissions = declaredPermissions(app);
  const permissionBadges = permissions.map((permission) => badge(labelFor("permissions", permission), "capability")).join("");
  const noRequirements = APP_PERMISSIONS.every((permission) => app.permissions[permission] === false);
  const authorName = authorDisplayName(app);
  const github = authorGithubUrl(app) ? `@${new URL(authorGithubUrl(app)).pathname.replaceAll("/", "")}` : "";
  const authorText = [authorName, github && github !== `@${authorName}` ? github : ""].filter(Boolean).join(" · ");
  const updatedDate = showUpdated ? parseDate(app.updated_at) : null;
  return `
    <article class="app-card">
      <a class="app-card-link" href="${escapeAttr(appHref(app))}">
        <div class="app-card-head">
          <img class="app-icon" src="${escapeAttr(app.assets.icon)}" alt="${escapeAttr(localized(app, "title"))}">
          <div class="app-title-block">
            <h3>${escapeHtml(localized(app, "title"))}</h3>
            ${authorText ? `<p class="app-author" title="${escapeAttr(authorText)}">${escapeHtml(authorText)}</p>` : ""}
          </div>
        </div>
        <div class="app-package-meta">
          <div class="app-package-field"><span class="card-meta-label">${escapeHtml(t("fields.version"))}</span><span class="card-meta-value">${escapeHtml(app.version || "—")}</span></div>
          <div class="app-package-field"><span class="card-meta-label">${escapeHtml(t("fields.size"))}</span><span class="card-meta-value">${escapeHtml(formatFileSize(app.download.size))}</span></div>
        </div>
        <p class="app-summary">${escapeHtml(localized(app, "summary"))}</p>
        <div class="app-taxonomy">
          <div class="app-tag-group">
            <span class="card-group-label">${escapeHtml(t("filters.categories"))}</span>
            <div class="badge-row app-categories">${categoryBadges}</div>
          </div>
          <div class="app-tag-group">
            <span class="card-group-label">${escapeHtml(t("filters.permissions"))}</span>
            <div class="badge-row app-signals">${permissionBadges || `<span class="card-permissions-empty">${escapeHtml(t(noRequirements ? "detail.noRequirements" : "detail.undeclared"))}</span>`}</div>
          </div>
        </div>
        ${showUpdated ? `<p class="app-updated"><span>${escapeHtml(t("fields.updated"))}</span>${updatedDate ? `<time datetime="${updatedDate.toISOString()}">${escapeHtml(formatDate(updatedDate))}</time>` : `<span>—</span>`}</p>` : ""}
      </a>
    </article>
  `;
}

function declaredPermissions(app) {
  return APP_PERMISSIONS.filter((permission) => hasPermission(app, permission));
}

function hasPermission(app, permission) {
  return app.permissions[permission] === true;
}

function localized(app, field) {
  const sources = [app.locales, app.i18n];
  const candidates = [...new Set([state.locale, state.locale.split("-")[0], "en"])];
  for (const locale of candidates) {
    for (const source of sources) {
      const value = source?.[locale]?.[field];
      if (typeof value === "string" && value.trim()) return value;
    }
  }
  return app[field] || "";
}

function authorDisplayName(app) {
  const author = app.author || {};
  return author.display_name || author.name || author.github || "";
}

function authorGithubUrl(app) {
  const github = String(app.author?.github || "").trim();
  if (!github) return "";
  if (github.startsWith("http://") || github.startsWith("https://")) return safeExternalUrl(github);
  if (!/^[A-Za-z0-9-]+$/.test(github)) return "";
  return `https://github.com/${encodeURIComponent(github)}`;
}

function safeExternalUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const href = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const url = new URL(href);
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

function formatFileSize(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return "—";
  const units = ["B", "KiB", "MiB", "GiB"];
  const index = value >= 1 ? Math.min(Math.floor(Math.log(value) / Math.log(1024)), units.length - 1) : 0;
  return `${new Intl.NumberFormat(state.locale, { maximumFractionDigits: index ? 1 : 0 }).format(value / 1024 ** index)} ${units[index]}`;
}

function badge(text, type = "") {
  return `<span class="badge ${escapeAttr(type)}">${escapeHtml(text)}</span>`;
}

function getPath(source, path) {
  return path.split(".").reduce((cursor, part) => cursor?.[part], source);
}

function labelFor(group, value) {
  return getPath(state.dict, `${group}.${value}`) || value;
}

function t(key, params = {}) {
  const value = getPath(state.dict, key) ?? key;
  if (typeof value !== "string") return value;
  return Object.entries(params).reduce((text, [name, replacement]) => {
    return text.replaceAll(`{${name}}`, replacement);
  }, value);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function parseDate(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(value) {
  const date = parseDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat(state.locale, { dateStyle: "medium" }).format(date);
}


function appHref(app) {
  return 'https://cardputer.cc/?from=dev-com_pi_tition#/apps/' + encodeURIComponent(app.share_code || app.uuid);
}
export function card(app, locale, dict) {
  state.locale = locale;
  state.dict = dict;
  return renderAppCard(normalizeApp(app));
}
