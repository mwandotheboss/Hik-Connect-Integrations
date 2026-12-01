# Contributing

Thanks for helping make Hik-Connect for Teams integrations easier for everyone. Corrections, new use cases and real-world findings are all welcome.

## Ways to contribute

- **Fix or clarify docs.** If you ran an API and the behaviour differs from what's written here, open a PR with the corrected text and, ideally, a redacted request and response.
- **Add a use case** under `docs/use-cases/`: an end-to-end design such as visitor management, payroll export, or alarm-to-Slack. Follow the structure of [attendance-sms-notifications.md](docs/use-cases/attendance-sms-notifications.md): goal, flow diagram, prerequisites, events and APIs, edge cases, reference code, and a test plan.
- **Improve the generator** in `tools/pdf-to-docs/` instead of editing `docs/reference/` by hand.
- **Report vendor-doc quirks** you've confirmed (wrong field names, typos, undocumented behaviour).

## Rules

- **Never commit secrets:** AK/SK, tokens, webhook secrets, device verification codes, or real personal data (names, phone numbers, faces). Redact payloads.
- Don't commit Hikvision's PDFs or SDK binaries unless the maintainer has confirmed that redistribution is allowed.
- Keep examples provider-neutral where possible (SMS, cloud, language).
- Say when something is **verified on a real device** and when it's **inferred from the vendor guide**.

## Workflow

1. Fork the repository and create a branch: `git checkout -b docs/my-change`.
2. Make your changes. Check that internal links work and Mermaid diagrams render in the GitHub preview.
3. Open a pull request that describes what changed and how you verified it.
