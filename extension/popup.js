const $ = (id) => document.getElementById(id);
const base = [
  [
    "update",
    ["Статус заявки", "Status update"],
    [
      "Здравствуйте, {{customer}}!\n\nЗаявка {{id}} «{{subject}}».\nСтатус: {{status}}.\n\n{{next}}",
      "Hi {{customer}},\n\nTicket {{id}}: {{subject}}.\nStatus: {{status}}.\n\n{{next}}",
    ],
  ],
  [
    "details",
    ["Запрос деталей", "Request details"],
    [
      "Здравствуйте! Уточните, пожалуйста, время возникновения проблемы по заявке {{id}}, шаги для повторения и точный текст ошибки. Пароли и коды присылать не нужно.",
      "Could you share the time of the issue, steps to reproduce and exact error message for ticket {{id}}? Please leave out passwords and access codes.",
    ],
  ],
  [
    "handoff",
    ["Передача смены", "Handoff note"],
    [
      "{{id}} · {{subject}}\nОписание: {{issue}}\nСтатус: {{status}}\nДальше: {{next}}",
      "{{id}} · {{subject}}\nIssue: {{issue}}\nStatus: {{status}}\nNext: {{next}}",
    ],
  ],
  [
    "resolved",
    ["Проверка решения", "Confirm resolution"],
    [
      "Здравствуйте! По заявке {{id}} выполнены следующие действия: {{next}}. Проверьте, пожалуйста, повторяется ли проблема.",
      "We took the following steps for ticket {{id}}: {{next}}. Could you check whether the issue persists?",
    ],
  ],
];
const state = { lang: 0, light: false, saved: {}, stars: [], selected: "update" };
const tr = (ru, en) => (state.lang ? en : ru);
const labels = Object.keys(fields);
let editing = null,
  version = 0;
function info(text, bad = false) {
  $("info").textContent = text;
  $("info").classList.toggle("bad", bad);
}
function persist() {
  chrome.storage.local
    .set({ preferences: state })
    .catch(() => info(tr("Настройки не сохранены.", "Settings could not be saved."), true));
}
function data() {
  return Object.fromEntries(labels.map((k) => [k, $(k).value]));
}
function fill(d) {
  for (const k of labels) $(k).value = d[k] || "";
  $("matches").replaceChildren();
  preview();
}
function templates() {
  const list = base.map(([id, title, body]) => ({
    id,
    title: title[state.lang],
    body: body[state.lang],
  }));
  const custom = state.saved[state.lang] || {};
  const result = new Map(list.map((t) => [t.id, t]));
  for (const t of Object.values(custom)) result.set(t.id, t);
  return [...result.values()].sort(
    (a, b) => Number(state.stars.includes(b.id)) - Number(state.stars.includes(a.id)),
  );
}
function refresh() {
  const list = templates();
  if (!list.some((t) => t.id === state.selected)) state.selected = list[0].id;
  $("templates").replaceChildren(
    ...list.map((t) => new Option((state.stars.includes(t.id) ? "★ " : "") + t.title, t.id)),
  );
  $("templates").value = state.selected;
  $("star").textContent = state.stars.includes(state.selected) ? "★" : "☆";
  $("star").title = tr("Избранное", "Favorite");
  const builtin = base.some((t) => t[0] === state.selected);
  $("reset").textContent = builtin ? tr("Сбросить", "Reset") : tr("Удалить", "Delete");
  $("reset").disabled = !state.saved[state.lang]?.[state.selected];
  editing = null;
  $("editor").hidden = true;
  $("output").hidden = false;
  preview();
}
function preview() {
  const chosen = templates().find((t) => t.id === state.selected);
  if (!chosen) return;
  const result = render(chosen.body, data());
  $("preview").value = result.text;
  $("copy").disabled = !!result.missing.length;
  $("check").classList.toggle("bad", !!result.missing.length);
  $("check").textContent = result.missing.length
    ? tr("Заполни поля: ", "Missing: ") +
      result.missing.map((k) => fields[k]?.[state.lang] || k).join(", ")
    : tr("Все поля шаблона заполнены.", "All template fields are filled.");
}
function theme() {
  document.body.classList.toggle("light", state.light);
  $("logo").src = state.light ? "icons/light.svg" : "icons/dark.svg";
  $("theme").textContent = state.light
    ? tr("Тёмная тема", "Dark mode")
    : tr("Светлая тема", "Light mode");
}
function localize() {
  document.documentElement.lang = tr("ru", "en");
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = el.dataset.t.split("|")[state.lang]));
  $("lang").textContent = tr("EN", "RU");
  $("title").placeholder = tr("Название", "Title");
  $("tokens").textContent = labels.map((k) => "{{" + k + "}}").join("  ");
  $("query").placeholder = tr("Номер заявки", "Ticket ID");
  for (const k of labels) $("label-" + k).textContent = fields[k][state.lang];
  theme();
  refresh();
  info(
    tr(
      "Открой страницу Confluence и введи ID заявки.",
      "Open a Confluence page and enter a ticket ID.",
    ),
  );
}
function edit(isNew) {
  editing = isNew
    ? { id: crypto.randomUUID(), title: "", body: "" }
    : templates().find((t) => t.id === state.selected);
  $("title").value = editing.title;
  $("body").value = editing.body;
  $("editor").hidden = false;
  $("output").hidden = true;
  info(
    tr(
      "Шаблон сохранится локально. Используй переменные вместо личных данных.",
      "Saved locally. Use placeholders instead of personal data.",
    ),
  );
}
async function search(event) {
  event.preventDefault();
  const query = $("query").value.trim();
  const ticket = ++version;
  fill({});
  if (!query) return;
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const frames = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: findRows,
      args: [query],
    });
    if (ticket !== version) return;
    const matches = frames[0]?.result;
    if (!Array.isArray(matches))
      return info(
        tr(
          "Страница Confluence не распознана. Поиск доступен только в Confluence.",
          "Page not recognized. Lookup is available only in Confluence.",
        ),
        true,
      );
    if (!matches.length)
      return info(
        tr("ID не найден в таблицах Confluence.", "No matching ID in Confluence tables."),
        true,
      );
    function choose(row) {
      fill(row);
      info(
        tr(
          "Заявка загружена. Проверь текст перед отправкой.",
          "Ticket loaded. Review before sending.",
        ),
      );
    }
    if (matches.length === 1) return choose(matches[0]);
    info(tr("Несколько совпадений. Выбери строку.", "Multiple matches. Select a row."));
    matches.forEach((m, i) => {
      const btn = document.createElement("button");
      btn.textContent = [i + 1, m.subject, m.customer, m.status, m.issue]
        .filter(Boolean)
        .join(" · ");
      btn.title = btn.textContent;
      btn.onclick = () => choose(m);
      $("matches").append(btn);
    });
  } catch {
    if (ticket === version)
      info(
        tr(
          "Не удалось прочитать вкладку. Открой страницу Confluence с таблицей.",
          "Cannot read this tab. Open a Confluence page with a table.",
        ),
        true,
      );
  }
}
async function init() {
  Object.assign(state, (await chrome.storage.local.get("preferences")).preferences);
  for (const k of labels) {
    const label = document.createElement("label"),
      caption = document.createElement("span");
    const input = document.createElement(["issue", "next"].includes(k) ? "textarea" : "input");
    caption.id = "label-" + k;
    input.id = k;
    input.autocomplete = "off";
    input.oninput = () => {
      version++;
      preview();
    };
    label.append(caption, input);
    $("fields").append(label);
  }
  localize();
  $("lang").onclick = () => {
    state.lang = 1 - state.lang;
    localize();
    persist();
  };
  $("theme").onclick = () => {
    state.light = !state.light;
    theme();
    persist();
  };
  $("search").onsubmit = search;
  $("clear").onclick = () => {
    version++;
    $("query").value = "";
    fill({});
    localize();
  };
  $("demo").onclick = () => {
    version++;
    $("query").value = "T-104";
    fill({
      id: "T-104",
      customer: tr("Алексей", "Alex"),
      subject: tr("Экспорт отчёта", "Report export"),
      status: tr("В работе", "In progress"),
      issue: tr("Экспорт CSV останавливается на 80%.", "CSV export stops at 80%."),
      next: tr(
        "Проверим журнал экспорта и сообщим результат до 16:00.",
        "We will review the export log and follow up by 16:00.",
      ),
    });
    info(tr("Пример с вымышленными данными.", "Demo with fictional data."));
  };
  $("templates").onchange = () => {
    state.selected = $("templates").value;
    refresh();
    persist();
  };
  $("star").onclick = () => {
    const id = state.selected;
    state.stars = state.stars.includes(id)
      ? state.stars.filter((k) => k !== id)
      : [id, ...state.stars];
    refresh();
    persist();
  };
  $("edit").onclick = () => edit(false);
  $("add").onclick = () => edit(true);
  $("cancel").onclick = localize;
  $("save").onclick = () => {
    const title = $("title").value.trim(),
      body = $("body").value.trim();
    if (
      !body ||
      !title ||
      /[{}]/.test(body.replace(/{{(id|customer|subject|status|issue|next)}}/g, ""))
    )
      return info(
        tr(
          "Проверь название, текст и имена переменных.",
          "Check title, body and placeholder names.",
        ),
        true,
      );
    state.selected = editing.id;
    (state.saved[state.lang] ??= {})[editing.id] = { id: editing.id, title, body };
    localize();
    persist();
  };
  $("reset").onclick = () => {
    if (!confirm(tr("Удалить сохранённую версию?", "Remove this saved version?"))) return;
    delete state.saved[state.lang][state.selected];
    if (!base.some((t) => t[0] === state.selected))
      state.stars = state.stars.filter((k) => k !== state.selected);
    localize();
    persist();
  };
  $("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("preview").value);
      info(tr("Ответ скопирован.", "Reply copied."));
    } catch {
      $("preview").select();
      info(tr("Нажми Ctrl+C для копирования.", "Press Ctrl+C to copy."), true);
    }
  };
}
init();
