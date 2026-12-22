const fields = {
  id: ["ID", "ID"], customer: ["Имя", "Name"], subject: ["Тема", "Subject"],
  status: ["Статус", "Status"], issue: ["Описание", "Description"], next: ["Следующий шаг", "Next step"]
};

function render(body, data) {
  const missing = new Set();
  const text = body.replace(/{{(.*?)}}/g, (token, key) => {
    key = key.trim();
    if (Object.hasOwn(data,key) && data[key].trim()) return data[key].trim();
    missing.add(key);
    return token;
  });
  return {text, missing: [...missing]};
}

// Injected as a standalone function. Only matching records leave the page.
function findRows(query) {
  const names = {
    id: ["id","номер","номер кейса","номер заявки","№","ticket id","case id","ticket","case","#"],
    customer: ["имя","клиент","name","customer","requester"],
    subject: ["тема","заголовок","subject","title","summary"],
    status: ["статус","status","state"],
    issue: ["описание","description","жалоба","обращение","проблема","issue","details"],
    next: ["следующий шаг","решение","next step","resolution","action"]
  };
  const clean = s => s.trim().toLowerCase().replace(/\s+/g," ");
  const results = [];
  for (const table of document.querySelectorAll("table")) {
    const rows = Array.from(table.rows);
    const header = rows.findIndex(r => Array.from(r.cells).some(c => names.id.includes(clean(c.textContent))));
    if (header < 0) continue;
    const keys = Array.from(rows[header].cells, c =>
      Object.keys(names).find(k => names[k].includes(clean(c.textContent))));
    for (const row of rows.slice(header+1)) {
      const cells = row.cells;
      if (clean(cells[keys.indexOf("id")]?.textContent || "") !== clean(query)) continue;
      const data = {};
      keys.forEach((key,i) => {
        if (key) data[key] = cells[i]?.textContent.trim() || "";
      });
      results.push(data);
    }
  }
  return results;
}

if (typeof module !== "undefined") module.exports = {render,findRows};
