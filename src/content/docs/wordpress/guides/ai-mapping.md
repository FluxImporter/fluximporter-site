---
title: AI mapping
description: Let OpenAI or Anthropic suggest how your source's columns map to WordPress fields, and detect what a source should import into, with your own key - and exactly what each call sends.
lede: The Map step suggests which source key fills each field. Name matching always runs; an AI provider you set up, with your own key, can refine it, and Detect with AI proposes what to import into.
---

## Two AI features

Both are optional and off until an Administrator sets up a provider. Without one, nothing is sent anywhere, and the wizard works with name matching alone.

- **Mapping suggestions**: when the **Map** step opens with nothing mapped, the provider suggests which source key fills each field, laid over name matching's suggestions. The same feature as on EmDash, with the same prompt, the same rules for its answer and the same limits.
- **Detect with AI**: a button on the **Map** step that proposes what the records become (**Import as**), the key and, for JSON and XML, the records path. It is WordPress-only.

## Turn on a provider

1. Open **Flux Importer → Settings**, then the **AI** tab.
2. Choose the **Provider**: **OpenAI** or **Anthropic**.
3. Enter your **API key** for that provider, or define `FLUXIMPORTER_AI_API_KEY` in `wp-config.php` to keep it out of the database.
4. Leave **Model** empty for the default (OpenAI's `gpt-4o-mini`, Anthropic's `claude-opus-5-5`), or name another model.
5. Choose **Test connection**: it says "Connected. _N_ models available.", or why it couldn't connect.
6. Choose **Save settings**.

Once saved, the key is never shown again. **Clear saved API key** removes it.

A developer can point the OpenAI provider at another OpenAI-compatible endpoint, such as a self-hosted model or a cloud provider's deployment, with the `flux_importer_ai_providers` filter. Everything below then goes to that address instead.

## What is sent

Flux Importer sends nothing on its own: no telemetry, no licence check, nothing when it's activated. It calls the provider only when you use one of these, and sends:

| Call | What it sends |
| --- | --- |
| **Mapping suggestions** | The source's field names, up to five sample records (each value cut to 200 characters), and the fields the import can fill on this site with their labels, types and choices. At most 100 fields and 200 keys, and at most 48 KiB in all: a larger sample is cut down, and one still too large isn't sent. |
| **Detect with AI** | Up to ten sample records with the source's field paths, the site's post types and taxonomies, and the **Instructions** from the AI settings. |
| **Test connection** | Only the key, to list the provider's models. |

The requests go to `https://api.openai.com/v1` or `https://api.anthropic.com/v1`, over HTTPS, with the key in a header. Sample records can hold personal data: choose a provider whose terms suit it. See OpenAI's [terms](https://openai.com/policies/services-agreement/) and [privacy policy](https://openai.com/policies/privacy-policy/), and Anthropic's [terms](https://www.anthropic.com/legal/commercial-terms) and [privacy policy](https://www.anthropic.com/legal/privacy).

### The Instructions setting

**Instructions**, on the AI tab, is up to 4,000 characters of your own guidance, such as which fields identify a record. It is added to the prompt of **Detect with AI**, and of nothing else: mapping suggestions use EmDash's fixed prompt and never see it.

## Suggestions in the Map step

When Map opens with nothing mapped, name matching runs first, then the provider is asked about the fields name matching didn't settle. The status line says how it went:

- **Suggestions by AI and name matching.**: the provider's answer was used. Each row it filled has an **AI** badge.
- **Suggestions by name matching.**: no provider is set up.
- **Suggestions by name matching · AI unavailable.**: a provider is set up but couldn't be used this time. A line under it says why, for example "The AI provider refused the key, so only name matching was used." or "The hourly limit of AI suggestions is reached, so only name matching was used."

The provider can only answer for the fields it was sent. A suggestion that names a field or a source key that doesn't exist, or uses one twice, is dropped, and the line says how many were. A number or date format it suggests is kept only when every sampled value reads with it. **Ask again** asks once more; if you've mapped rows yourself, it asks first whether to keep them.

Nothing the provider says is shown in the admin: only the codes above. A failure is never an error: the wizard keeps name matching's suggestions and carries on.

## What is never suggested

- **Author**, **Parent** and **Role**, which look up existing users, posts and roles. Map them yourself. See [Taxonomies, references and authors](/wordpress/guides/taxonomies/).
- **Taxonomies**: map their rows yourself.

## Detect with AI

**Detect with AI** shows on the Map step once a provider is set up. It sends the sample (see [What is sent](#what-is-sent)) and applies what the provider proposes: **Import as**, the **Key** and, for JSON and XML, the records path. The status line says "Target and key detected by AI." Check each one: you can change them all.

It waits up to 90 seconds for an answer from Anthropic, 60 from OpenAI. On a host that stops requests sooner, choose a faster model.

## Limits

- **30 mapping-suggestion calls per site per hour** (UTC). The next call in that hour uses name matching alone.
- A suggestion call waits up to 90 seconds, less for a short list of fields.
- One call per request, never retried by itself. Detect with AI asks a second time only when the first answer wasn't usable and there's time left.

See also the AI providers in [Settings and permissions](/wordpress/settings/#ai), and the separate [Agent access](/wordpress/guides/agents/), which lets an AI agent run imports through the Abilities API.
