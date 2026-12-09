---
title: Your first import
description: Import a small CSV file into WordPress posts with the New import wizard, from upload to finished run.
lede: Import a three-row CSV file into posts, start to finish. It takes a few minutes and shows every step of the wizard.
tableOfContents:
  maxHeadingLevel: 2
---

## Before you start

- Flux Importer is [installed and active](/wordpress/).
- You are signed in as an Administrator. Only users who can `manage_options` can import. See [Settings and permissions](/wordpress/settings/).
- This page imports into **Posts**. Any public post type works the same way.

## The sample file

Save this as `posts.csv`:

```csv title="posts.csv"
id,title,slug,excerpt,body
1001,Welcome to the new site,welcome,A short hello from the team.,"We moved to **WordPress**. More posts soon."
1002,Spring opening hours,spring-hours,Longer hours from April.,"From 1 April we open at *8:00*, Monday to Saturday."
1003,Meet the team,meet-the-team,Who answers your emails.,"Three of us run the shop. Say hello at the counter."
```

The `id` column matters most. It is the **import key**: a value that identifies each record. The importer stores each post's key with the post, so if you import the file again, it updates those three posts instead of creating copies.

The `body` column holds Markdown. The importer converts it to HTML when you tell it the format.

## 1. Choose the file

Open **Flux Importer → Imports** in the admin menu and choose **New import**. The wizard opens on its first step, **Source**.

On the **Upload a file** tab, choose **Choose a file** and pick `posts.csv`. The wizard uploads it and reads a sample. When it's done, it shows the file's name and size, **How to read it** (Format **CSV**, from the file name, and Delimiter **Comma**), and a **Sample** table that says "3 records · 5 keys", with each column, what its values look like and its first values.

Choose **Next: Map**.

## 2. Map the columns

**Map** asks first what each record becomes. **Import as** is **Posts**; leave it.

The wizard fills in a mapping as soon as the step opens. With no AI provider set up, the status line says "Suggestions by name matching.", and it matches columns to fields by their names:

| Field   | Value from |
| ------- | ---------- |
| Key     | `id`       |
| Slug    | `slug`     |
| Title   | `title`    |
| Content | `body`     |
| Excerpt | `excerpt`  |

Each suggested row has a **Name** badge. If a row is wrong, pick another column in its **Value from** list.

Then tell the importer the body is Markdown. Choose **Content** (the field's name) to open its **Details** beside the table. Set **Mapping type** to **Rich text (HTML)** and **Source format** to **Markdown**.

Under the table, **Options** sets how posts are written. The defaults suit a first import:

- **Records**: **Create and update**. New keys create posts, known keys update them.
- **Status**: **Publish**. Choose **Draft** if you'd rather check the posts before they go live.

Leave **Save as template** unticked for now. A template saves this mapping so you can run it again or schedule it; see [Templates](/wordpress/guides/templates/).

**Next: Preview** stays disabled while something blocks the import, and says what, for example "Choose the source key that identifies each record". When nothing does, choose it.

## 3. Preview the dry run

**Preview** runs the whole import as a **dry run**: it checks every record and writes nothing. When it finishes, it says "Dry run of 3 records. Nothing is written yet." and shows what the import would do:

- The counts: here, **3 to create**.
- A line that says how the posts go live: "Entries will be published."
- A table with each record's key, its **Action** and its **Changes**: each field's value before and after.

If a record would fail, the table says why. Fix the mapping with **Back to Map**; the dry run starts again when you come back.

## 4. Run the import

Choose **Run import**. The **Run** step imports exactly the records the dry run checked, with a progress bar, and ends with "Import complete." and the counts: **3 created**.

Choose **View the entries** to open the posts, or **See all imports** to go to the Imports page.

:::caution[Keep the page open]
The page runs the import while it is open. If you leave, the import stops where it is and nothing is lost: its row on the **Jobs** tab offers **Run** to carry on. Short imports like this one finish in a moment. Scheduled imports and rollbacks run in the background instead.
:::

## Where to see the result

The **Jobs** tab of the Imports page lists every import, newest first. Your run shows as **One-off import**, because it wasn't saved as a template, marked **Wizard**, with when it started, its status (**Completed**) and its records (**3 created**). Dry runs are listed apart, under **Dry runs**, and never count as imports.

Each row has the actions for that import:

- **Download log** saves a CSV with every record and its outcome. **Download failed records** saves only the ones that failed.
- **Roll back** undoes the import: it moves the posts it created to the Trash and restores the ones it updated, and keeps any post someone edited since. See [Rollback and the run log](/wordpress/guides/rollback/).

Each post the import wrote also shows it: its edit screen has an **Import** box with the import that wrote it, and the Posts list can show a **Last import** column. See [Re-run and re-import](/wordpress/guides/re-import/).

Now import `posts.csv` a second time. The dry run shows **3 unchanged**: the key matched each record to the post it created, and nothing differs. Change a title in the file and import it again, and it shows **1 to update**.

## Next steps

- [The import wizard](/wordpress/guides/wizard/): every step and setting in detail.
- [Templates](/wordpress/guides/templates/): save a mapping to reuse it.
- [URL sources and credentials](/wordpress/guides/url-sources/): import from a feed instead of a file.
