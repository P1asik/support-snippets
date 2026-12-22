[Русский](README.md)

# Support Snippets for Confluence

A Chrome extension designed **exclusively for Confluence**. Find a ticket by ID in a table on the current Confluence page, review a draft and copy it without modifying the page.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/confluence-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/confluence-en-light.png">
  <img src="assets/confluence-en-dark.png" width="770" alt="Support Snippets for Confluence. Example reply for ticket T-104">
</picture>

## Install

1. Use **Code → Download ZIP** and extract the repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Click **Load unpacked** and select [extension](extension), the folder containing manifest.json.

Open the popup, select **EN** and click **Demo**. Change the status or next step to see the preview update without a ticket system.

## Look up a ticket

Open a Confluence page with a ticket table, enter an ID and click **Find in Confluence**. If several rows match, choose one. Only rows loaded on the page are searchable.

Lookup recognizes `*.atlassian.net/wiki/` URLs or Confluence page metadata. Custom domains without this metadata are unsupported. The extension checks the main document and accessible same-origin TinyMCE editor frames.

Choose a status update, a request for details, a shift handoff or a resolution check. Star a template to move it to the top. You can create templates, edit the defaults and reset them. Edits are stored separately for each language. Switching languages changes the UI and template, leaving the original ticket text untouched.

| Placeholder | Example column headers |
|---|---|
| `{{id}}` | ID, Ticket ID, Case ID |
| `{{customer}}` | Name, Customer, Requester |
| `{{subject}}` | Subject, Title, Summary |
| `{{status}}` | Status, State |
| `{{issue}}` | Description, Issue |
| `{{next}}` | Next step, Resolution |

Copying is disabled until all fields required by the current template are filled.

## Privacy and permissions

The extension uses Manifest V3. A lookup uses `activeTab` and `scripting` to return recognized fields from matching rows. The copy button uses `clipboardWrite` to write to the system clipboard.

Preferences, favorites, template selection and manually saved templates persist in `storage.local`. Use placeholders for personal information. Ticket fields are discarded when the popup closes. The operating system may retain clipboard history. There is no backend, analytics or automatic sending.

## Verify

Copy the [sample table](tests/demo.html) to a test page in Confluence. Search that page for `T-104` for one match or `T-202` for two. Run `node --test tests/core.test.js` with Node.js 20+ to test matching and substitution.
