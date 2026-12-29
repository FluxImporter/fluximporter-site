---
title: Google Sheets
description: Import a Google Sheets tab into EmDash with Flux Importer Pro - service account, API key or Google sign-in, the fields, incremental runs, limits and errors.
lede: The Google Sheets source reads one tab of a spreadsheet, with a header row for the column names, and imports its rows as records.
sidebar:
  label: Google Sheets
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer Pro 1.1.0 or later. See [what all API sources share](/emdash/pro/sources/).

**Give the sheet a column with a unique ID for each row** and use it as the import key. Without one, rows are keyed by row number, and inserting a row changes the key of every row below it.

## Set up access

Choose one way to sign in.

- **Service account.** In a Google Cloud project, enable the Google Sheets API, create a service account and download its JSON key. Share the spreadsheet with the account's email address, as with a person. Enable the Google Drive API too, so unchanged sheets can be skipped.
- **API key.** Only for a sheet shared with **Anyone with the link**.
- **Google account.** Add a Google [sign-in credential](/emdash/pro/oauth/#google).

## Settings

| Setting | Required | Meaning |
| --- | --- | --- |
| Spreadsheet | yes | The spreadsheet's address from the browser, or its ID. |
| Sign in with | no | Service account key, API key or Google account. Left empty, the key that is set decides. |
| Service account key, API key or Google account | one of them | The secret or credential for that way. |
| Tab | yes | Picked from the spreadsheet. Renaming the tab later keeps the source working. |
| Header row | no | The row with the column names, 1 by default. Rows above it are ignored. |

An empty column name becomes `column_<letter>`, a repeated one gets `_2`, and `_row` holds the sheet's row number. Dates are read as `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ss`, without a timezone.

## Incremental runs

With a service account or an API key, a scheduled run first asks Google Drive when the file last changed, and reads nothing when it hasn't. Formulas that change without an edit (`NOW()`, `IMPORTRANGE`, `GOOGLEFINANCE`) don't move that time, so such a change alone isn't picked up.

With a Google account, or when Drive doesn't answer, every run reads the sheet and imports nothing if its content is the same.

## Limits

Google allows 300 read requests a minute per project and 60 per user. A fetch makes two requests plus one per 50,000 cells, so a sheet of a few million cells fits in the 120 seconds. The site's [size limit](/emdash/pro/sources/#time-limits) applies.

## Errors

| Code and message | What to do |
| --- | --- |
| `AUTH_FAILED`, not shared | Share the sheet with the service account's email, or with anyone with the link for an API key, or sign in with an account that can open it. |
| `AUTH_FAILED`, the key was refused | The key was deleted or disabled, or the server's clock is wrong. |
| `AUTH_FAILED`, API key restrictions | Allow the Google Sheets API, and this server, in the key's restrictions. |
| `BAD_CONFIG`, enable the API | Enable the Google Sheets API in the key's project. |
| `BAD_CONFIG`, an Excel file | Save it as a Google Sheet, or import the `.xlsx` file from a URL. |
| `NOT_FOUND` | Check the spreadsheet and the tab. |
| `RATE_LIMITED` | Run it less often. |
