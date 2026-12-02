# Security policy

## Reporting a vulnerability

Please **don't** open a public issue for security problems in this repository's code or docs (for example in the webhook signature check of [`services/attendance-sms`](services/attendance-sms/README.md)).

Report them privately through [GitHub security advisories](https://github.com/mwandotheboss/Hik-Connect-Integrations/security/advisories/new). You'll get a reply within 7 days.

Vulnerabilities in Hikvision products, Hik-Connect for Teams or the HPNetSDK should go to the Hikvision Security Response Center (HSRC, linked from the cybersecurity section of hikvision.com), not here.

## If you leaked a secret

If you committed an HCT AK/SK, a token, a webhook secret or an SMS API key, even to a fork:

1. Rotate it straight away (Hikvision support for AK/SK, your SMS provider's dashboard for API keys).
2. Then remove it from the Git history. Deleting the file in a new commit isn't enough.
