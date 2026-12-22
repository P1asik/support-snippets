[Русский](README.md)

# Support Snippets

A Chrome extension for drafting support replies. Look up a ticket in an HTML table, review the populated template and copy the result. You decide when and where to send it.

![Plasik. Drafting a reply to a fictional report export ticket](assets/demo-en.png)

## Install

1. Use **Code → Download ZIP** and extract the repository.
2. Open `chrome://extensions` and enable Developer mode.
3. Click **Load unpacked** and select [extension](extension), the folder containing manifest.json.

Open the popup, select **EN** and click **Demo**. Change the status or next step to see the preview update without a ticket system.

## Look up a ticket

Enter an ID and click **Find in table**. The extension reads HTML tables in accessible frames of the active tab. If several rows match, choose one. For virtualized tables, scroll to the ticket first. You can also fill in all fields manually.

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

Run `python -m http.server 8080 --bind 127.0.0.1` from the repository root and open the [sample table](http://127.0.0.1:8080/tests/demo.html). Search for `T-104` for a single match or `T-202` for a choice of two rows. Run `node --test tests/core.test.js` with Node.js 20+ to test matching and substitution.
