const test = require("node:test");
const assert = require("node:assert/strict");
const { render, findRows } = require("../extension/core");

test("Substitute literal text without evaluating embedded placeholders", () => {
  assert.equal(
    render("{{id}} / {{issue}}", { id: "17", issue: "$1 {{id}}" }).text,
    "17 / $1 {{id}}",
  );
});
test("Flag empty and unknown variables once", () => {
  assert.deepEqual(render("{{id}} {{id}} {{other}}", { id: " " }).missing, ["id", "other"]);
});
test("Find exact IDs, keep duplicates and skip unrelated columns", () => {
  const table = (rows) => ({
    rows: rows.map((row) => ({ cells: row.map((textContent) => ({ textContent })) })),
  });
  global.location = new URL("https://demo.atlassian.net/wiki/spaces/TEST");
  global.document = {
    querySelector: () => null,
    querySelectorAll: (q) =>
      q !== "table"
        ? []
        : [
            table([
              ["Номер заявки", "Тема", "Служебное поле"],
              ["11", "A", "x"],
              ["1", "B", "y"],
            ]),
            table([
              ["Title", "Ticket ID"],
              ["C", " 1 "],
            ]),
          ],
  };
  assert.deepEqual(findRows("1"), [
    { id: "1", subject: "B" },
    { subject: "C", id: "1" },
  ]);
  assert.deepEqual(findRows("2"), []);
  delete global.document;
  delete global.location;
});

test("Reject unrelated tabs before reading tables", () => {
  global.document = {
    querySelector: () => null,
    querySelectorAll: () => {
      throw Error("Unexpected scan");
    },
  };
  for (const url of [
    "https://demo.atlassian.net/jira",
    "https://other.example/wiki",
    "https://demo.atlassian.net.example/wiki/",
  ]) {
    global.location = new URL(url);
    assert.equal(findRows("1"), null);
  }
  delete global.document;
  delete global.location;
});
test("Recognize self-hosted Confluence metadata", () => {
  global.location = new URL("https://docs.example/display/TEST");
  global.document = {
    querySelector: (q) => (q.includes("generator") ? { content: "Atlassian Confluence 9" } : null),
    querySelectorAll: () => [],
  };
  assert.deepEqual(findRows("1"), []);
  delete global.document;
  delete global.location;
});

test("Match Russian column names and exclude unrecognized cells", () => {
  const table = {
    rows: [
      ["Номер заявки", "Тема", "Статус", "Внутренняя заметка"],
      ["T-104", "Экспорт отчёта", "В работе", "Только для команды"],
    ].map((row) => ({ cells: row.map((textContent) => ({ textContent })) })),
  };
  global.location = new URL("https://docs.example/wiki/");
  global.document = {
    querySelector: (q) => (q.includes("ajs-product-name") ? { content: "Confluence" } : null),
    querySelectorAll: (q) => (q === "table" ? [table] : []),
  };
  try {
    assert.deepEqual(findRows("t-104"), [
      { id: "T-104", subject: "Экспорт отчёта", status: "В работе" },
    ]);
  } finally {
    delete global.location;
    delete global.document;
  }
});
