---
title: Google Sheets
description: Import a Google Sheets tab with Flux Importer Pro - service account, API key or Google sign-in, header rows, row keys, later runs, limits and errors.
lede: The Google Sheets source reads one tab of a spreadsheet and hands each row to the importer as a record.
sidebar:
  label: Google Sheets
tableOfContents:
  maxHeadingLevel: 2
---

Needs Flux Importer 1.1.0 or later. Every fetch checks the [licence](/wordpress/pro/install/) first.

## Choose how to sign in

Set **one** of these.

- **Service account key.** In your Google Cloud project, enable the **Google Sheets API**, make a service account and download its JSON key. Share the spreadsheet with the service account's e-mail, as with a person. Also enable the **Google Drive API**, so an unchanged sheet can be skipped without reading it.
- **API key.** Only for a sheet shared with "Anyone with the link". Restrict the key to the Sheets API.
- **Google account.** Choose **Sign in with: Google account** and pick a Google [sign-in credential](/wordpress/pro/oauth/#google). Paste the spreadsheet's URL: the sign-in can't browse your Drive.

## Fields

| Field | Meaning |
| --- | --- |
| Spreadsheet | Its URL or ID. |
| Sign in with | Optional. Left empty, the key you set decides. |
| Service account key | The JSON file's contents. |
| API key | For a shared sheet. |
| Google account | An OAuth sign-in credential. |
| Tab | Chosen from the spreadsheet. |
| Header row | The row holding the column names. Default 1. |

## Records

Each column name is a key. Empty names become `column_<letter>`, and repeated names get `_2`. `_row` holds the row number. Rows without values are skipped. Dates are written as `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm:ss`, without a timezone.

**Add an ID column.** Without one, rows can only be matched by row number, and inserting a row then moves every key below it.

## Later runs

With a service account and the Drive API, a sheet whose modified time hasn't changed isn't read. Formula results that change without an edit, such as `IMPORTRANGE`, don't move that time: force a run to read them. Otherwise the sheet is read, and an unchanged result is skipped.

## Limits

A fetch has 120 seconds, in steps that fit your host's time limit, and reads several million cells in that time. The site's upload limit applies to the result. Google allows 60 read requests a minute per user per project.

## Errors

| Message or code | What to do |
| --- | --- |
| "Google refused the service account key" (`AUTH_FAILED`) | Make a new key, and check the server's clock. |
| "The spreadsheet isn't shared with …" (`AUTH_FAILED`) | Share it with the named address, with anyone with the link, or with the signed-in account. |
| "Enable the Google Sheets API in the Google Cloud project of this key" (`BAD_CONFIG`) | Enable it. |
| An API key restriction message (`AUTH_FAILED`) | Allow the Sheets API, and this server, in the key's restrictions. |
| "This is an Excel file stored in Google Drive, not a Google Sheet" (`BAD_CONFIG`) | Save it as a Google Sheet, or import the `.xlsx` from a URL. |
| `NOT_FOUND` | Check the spreadsheet and tab. |
| `RATE_LIMITED`, `TIMEOUT`, `TOO_LARGE` | Schedule less often, or use a smaller tab. |
