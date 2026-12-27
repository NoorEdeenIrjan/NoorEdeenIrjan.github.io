# Cybersecurity & AI Lab

[![Security lab checks](https://github.com/NoorEdeenIrjan/NoorEdeenIrjan.github.io/actions/workflows/lab-checks.yml/badge.svg)](https://github.com/NoorEdeenIrjan/NoorEdeenIrjan.github.io/actions/workflows/lab-checks.yml) · [الدليل العربي](README.ar.md) · [Portfolio](https://nooredeenirjan.github.io/)

Four browser tools for investigating security signals. Try a synthetic login sequence, compare it with a statistical baseline, or check the provenance of a file or public reference. The tools process inputs in the browser and require no API keys.

## Try the tools

| Tool | Input | What to inspect |
| --- | --- | --- |
| [Login review](https://nooredeenirjan.github.io/lab.html) | UTC time, account alias, FAIL or OK | A success after at least three failures in five minutes. A success resets the count for that account. |
| [Anomaly detector](https://nooredeenirjan.github.io/review.html#anomaly) | 5–500 prior counts from equal windows and one new count | Distance to the third nearest neighbor compared with the historical 95th percentile. |
| [OSINT source ledger](https://nooredeenirjan.github.io/lab.html#sources) | UTC time and a public HTTP(S) URL per line | First and last observation, duplicate count and original rows. Links are never fetched. |
| [File integrity](https://nooredeenirjan.github.io/review.html#integrity) | A file up to 16 MiB and an optional trusted SHA-256 value | Byte-level agreement with the reference. Use HTTPS or localhost for Web Crypto. |

## One case, two different questions

Paste these synthetic rows into Login review.

```text
2026-01-01T00:00:00Z lab FAIL
2026-01-01T00:01:00Z lab FAIL
2026-01-01T00:02:00Z lab FAIL
2026-01-01T00:04:00Z lab OK
```

The rule returns rows 1–4. Move the success to 00:06:00Z and the first failure falls outside the window. Only two failures remain, so the alert disappears.

Now try historical counts **0 1 2 3 4** and a new count of **3** in the anomaly detector. Its third-neighbor distance is 1 against a threshold of 3. The count is ordinary for this tiny baseline even though the original sequence triggered a review. The rule sees event order. The model sees only counts.

Change the new count to **6**. The distance rises to 4 and triggers review. This example demonstrates behavior only. Measuring detection quality requires labeled held-out data.

## Reproduce locally

Use a current Node.js release with Web Crypto, such as Node 24. From the repository root run

```sh
node --test
```

No dependency installation is needed. The tests cover the analysis functions, local HTML links, asset references and inline script syntax. They do not measure detection accuracy or replace browser testing.

## Scope and limitations

- Use synthetic or redacted data. Never paste credentials, private URLs or raw customer logs.
- Preserve original records separately. URL normalization removes fragments and UTM fields and may merge distinct views.
- A matching checksum cannot establish that a file is safe. Obtain the reference through a trusted channel.
- Submit only minimal synthetic examples in public bug reports.

Maintained by [Noor Edeen Irjan](https://github.com/NoorEdeenIrjan). Developed with AI assistance for defensive education.
