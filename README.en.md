[Русский](README.md) · [Install](#install) · [Sample table](tests/demo.html)

# Support Snippets for Confluence

**Development period** · June–July 2026

This Chrome extension finds a ticket by ID in a table on the current Confluence page and fills in a reply template. Review the fields and copy the draft without modifying the page.

**Who it helps** · Support agents and on-call engineers who track tickets in Confluence and hand open cases to the next shift.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/confluence-en-dark.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/confluence-en-light.png">
  <img src="assets/confluence-en-dark.png" width="770" alt="Support Snippets for Confluence. Example reply for ticket T-104">
</picture>

## Try a shift handoff

A user reports that a CSV export stops at 80%. The next shift needs to know what happened and when the user expects an update.

1. Open the extension, switch to **EN** and click **Demo** to load fictional ticket `T-104`.
2. Select **Handoff note**. The draft includes the subject, issue, status and next step.
3. Edit **Next step** to specify the remaining check and the promised follow-up time. Review the draft and click **Copy reply**.

The extension never sends a message. If a required field is empty, the preview identifies it and disables copying.

## Install

1. Select **Code → Download ZIP** and extract the archive.
2. Enable Developer mode at `chrome://extensions`.
3. Select **Load unpacked** and choose the [extension](extension) directory containing `manifest.json`.

## Lookup and templates

Enter an ID and click **Find in Confluence**. Only rows already loaded on the page are searchable. If several rows match, choose one.

| Placeholder | Example column headers |
|---|---|
| `{{id}}` | ID, Ticket ID, Case ID |
| `{{customer}}` | Name, Customer, Requester |
| `{{subject}}` | Subject, Title, Summary |
| `{{status}}` | Status, State |
| `{{issue}}` | Description, Issue |
| `{{next}}` | Next step, Resolution |

The four built-in templates cover status updates, requests for details, shift handoffs and resolution checks. Save custom templates separately for each language. Switching languages changes the interface and template while preserving the original ticket text.

## Access and storage

- Lookup works only in Confluence. It recognizes `*.atlassian.net/wiki/` and Confluence metadata. It checks the main document and accessible same-origin TinyMCE editor frames. Custom domains without that metadata are unsupported.
- A search uses `activeTab` and `scripting` on the current tab. Only recognized fields from matching rows reach the popup.
- Preferences, favorites and saved templates persist in `storage.local`. Use placeholders for names and ticket numbers in saved templates.
- Ticket fields are discarded when the popup closes. Copying uses `clipboardWrite`. The operating system may retain clipboard history.

## Verification

Copy the [sample table](tests/demo.html) to a test page in Confluence. Search for `T-104` for one match or `T-202` for two. Lookup is disabled on the standalone HTML file.

Run `node --test tests/core.test.js` with Node.js 20+ to check [lookup and substitution](extension/core.js).
