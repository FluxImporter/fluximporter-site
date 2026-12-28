---
title: FTP, FTPS and SFTP
description: Settings for the FTP, FTPS and SFTP sources of Flux Importer Pro on WordPress - choosing the file, passive mode, host key pinning and Forget, the file format, size and time limits, and every error.
lede: An FTP, FTPS or SFTP source fetches one file for the importer - the newest file that matches a path on the server - and the importer reads it like an upload. The site's own PHP makes the connection, in steps that fit the host's time limit.
sidebar:
  label: FTP, FTPS and SFTP
tableOfContents:
  maxHeadingLevel: 2
---

Add one on the **Sources** tab with **Add a source**: choose the **Kind** (**FTP**, **FTPS (explicit TLS)** or **SFTP**), give the source a **Name**, fill in its settings and **Save**. Then choose **Fetch now** to check it, pick it in the wizard's **Saved source** tab, or [schedule](/wordpress/guides/schedules/) it. Every fetch checks the [licence](/wordpress/pro/install/) first. Other sources have their own pages: see the [overview](/wordpress/pro/).

## Passwords and keys are stored as credentials

A password, a private key or a passphrase is saved as a **secret** [credential](/wordpress/guides/url-sources/#credentials), encrypted, and named after the source and the setting, such as `nightly-stock-password`. It is listed under **Credentials** on the Sources tab as "Secret, for connectors such as SFTP", and its value is never shown again. When you edit the source, the field says **Saved**: **Keep** the stored value, **Replace** it, or **Remove** it.

## The file's format

A connector hands the importer the file as it is, and the importer reads it in the format the **template** names. In the wizard, the format is proposed from the file's extension, and the wizard asks you to confirm it ("The file is read as CSV, from its extension. Is that its format?") before you go on: choose **Yes, it is CSV**, or another format. The template then carries it, so schedules read the file the same way.

## FTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | A host name or IP address, without scheme, port or path. Up to 253 characters. |
| Port | no | `21` | |
| User | yes | | Up to 256 characters. |
| Password | yes | | Up to 1,024 characters. A secret. |
| Path | yes | | A file, or a pattern in the last part ([choosing the file](#choosing-the-file)). Up to 1,024 characters. A relative path starts in the login directory. |
| Passive mode | no | on | Turn it off only for a server that needs active mode. |

:::caution[Plain FTP is not encrypted]
FTP sends the password and the file in clear text. The admin says so next to the settings. Use FTPS or SFTP when the server supports them.
:::

## FTPS

Explicit FTPS: FTP over TLS, started with `AUTH TLS`, with the data connection protected too. The settings are those of FTP, plus:

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Extra CA certificates | no | none | One or more PEM certificates, up to 65,536 characters, trusted as well as WordPress's, for a server with a private CA or a self-signed certificate. |

FTPS **always verifies the server's certificate**: its chain must lead to a trusted CA and it must name the host. No setting turns that off: add the CA instead. Implicit FTPS (port 990) isn't supported.

## SFTP

| Setting | Required | Default | Meaning |
| --- | --- | --- | --- |
| Host | yes | | As FTP. |
| Port | no | `22` | |
| User | yes | | |
| Password | one of password and private key | | Up to 1,024 characters. A secret. |
| Private key | one of password and private key | | An OpenSSH or PEM private key (RSA, ECDSA or Ed25519), up to 16,384 characters. A secret. |
| Key passphrase | no | | Only for a private key that is encrypted. A secret. |
| Path | yes | | As FTP. |
| Host key | | | The server's key fingerprint, stored by the first connection. Read-only. See below. |

Set a password or a private key, not both. The key is read before connecting, so a key that can't be read, or a missing or wrong passphrase, is `BAD_CONFIG`, not `AUTH_FAILED`.

An encrypted OpenSSH key is decrypted on every fetch step, which takes about 2 seconds at OpenSSH's default 16 rounds, and more with more rounds. On a host with a short time limit, use a PEM key, or an OpenSSH key made with few rounds.

SFTP needs no PHP extension: Pro brings its own SSH library.

### Host key pinning

SFTP trusts a server's key on first use, then holds it to that key.

- The **first connection** whose key exchange succeeds stores the key the server offered, whether the fetch then succeeds or fails. The source's **Host key** shows its fingerprint (`SHA256:…`, as `ssh-keygen -lf` prints it).
- **From then on**, a server that offers another key is refused with `CONNECT_FAILED`, naming both fingerprints, before any login. Nothing is downloaded, and the last good fetch stays.
- **When the server was rekeyed on purpose**, edit the source and choose **Forget** next to the host key, then save. The next connection stores the new key. Changing the host or the port forgets it too.

## Choosing the file

The **Path** names one file, or a pattern in its last part:

- `*` matches any run of characters, `?` one character, `[abc]` and `[a-z]` one character of a set, and `\` makes the next character literal. Matching is case-sensitive. The directory part is a plain path.
- Among the regular files that match, the connector takes the **newest by modification time**, and on a tie the greatest name. Nothing matching is `NOT_FOUND`, naming the directory and the pattern.
- A path without a pattern must be a regular file. On SFTP, a symbolic link counts as the file it points to.

For example, `exports/products-*.csv` picks the newest `products-…csv` in `exports`.

## Changes and schedules

The connector compares the chosen file's path, size and modification time with the last fetch before it downloads, and the content's SHA-256 afterwards. An unchanged file isn't downloaded again, so a [schedule](/wordpress/guides/schedules/) skips it, as it skips an unchanged URL feed. A server that reports no modification time always downloads, and relies on the hash.

## Limits and timeouts

- **Size.** The site's upload limit, as for URL sources. A file whose listed size is over it is refused before downloading; a download that grows past it is stopped. Both are `TOO_LARGE`.
- **Time.** 15 seconds to connect (DNS, TCP, TLS or SSH, and the login) and 120 seconds for the whole fetch, summed over its steps. Running out is `TIMEOUT`.
- **Steps.** A download that doesn't fit one step carries on in the next, from where it stopped, when the server can resume. A file whose server can't resume must arrive within one step; otherwise the fetch fails with `TIMEOUT`, naming the host's time limit. `wp flux-importer fetch <source>` has no time limit.
- **Nothing partial.** A failed fetch keeps no file and leaves the last successful fetch as it was.

Private and loopback hosts are allowed: you enter the host yourself. This is different from URL sources, whose addresses come from feeds and redirects.

## Errors

A failure carries one of these codes, and a message saying what was tried (`host:port`, the path) and the server's own words, with every secret masked. It shows on the source's row.

| Code | When |
| --- | --- |
| `LICENCE_INACTIVE` | The licence check refused; the message says why. Nothing was sent to the server. |
| `CONNECT_FAILED` | The host can't be resolved or reached, refuses the connection, or the TLS or SSH handshake fails: a certificate FTPS can't verify, an SFTP host key that doesn't match the stored one. |
| `AUTH_FAILED` | The server refuses the login. |
| `NOT_FOUND` | The file or directory doesn't exist or isn't readable, or nothing matches the pattern. |
| `TOO_LARGE` | The file is over the limit. |
| `TIMEOUT` | The 15 second or 120 second limit ran out, or a download that can't resume outgrew one step. |
| `BAD_CONFIG` | The settings aren't valid for the kind, or a credential they name doesn't exist. Refused before any connection. |
