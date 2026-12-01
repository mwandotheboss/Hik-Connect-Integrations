# pdf-to-docs

Regenerates `docs/reference/` from the vendor *Hik-Connect for Teams OpenAPI Developer Guide* PDF. Use it when Hikvision publishes a new version of the guide.

## Requirements

- Node.js 18+
- `pdftotext` from [Poppler](https://poppler.freedesktop.org/) (bundled with Git for Windows; `apt install poppler-utils`; `brew install poppler`)

## Usage

```bash
# 1. Extract the PDF text in reading order ("raw" mode keeps table rows together)
pdftotext -raw -enc UTF-8 "Hik-Connect for Teams OpenAPI Developer Guide_V2.15.500_20260904.pdf" /tmp/hct-raw.txt

# 2. Strip running headers and page numbers
sed -i -e '/Developer Guide$/d' -e '/^[0-9]\{1,3\}$/d' /tmp/hct-raw.txt

# 3. Generate the API pages, objects and error codes
node tools/pdf-to-docs/gen.js /tmp/hct-raw.txt docs/reference

# 4. Generate the data dictionary
node tools/pdf-to-docs/dict.js /tmp/hct-raw.txt docs/reference/data-dictionary.md
```

Outputs:

| Output | From |
|---|---|
| `docs/reference/api/NN-*.md` + `README.md` + `endpoints.json` | Chapter 5 (API Reference) |
| `docs/reference/objects.md` | Appendix A.3 |
| `docs/reference/error-codes.md` | Appendix A.4 |
| `docs/reference/data-dictionary.md` | Appendix A.1 |

`docs/reference/time-formats.md` (appendix A.2) is written by hand.

## How it works and its limits

The vendor PDF has no machine-readable source, so the scripts parse table text heuristically:

- Endpoint sections are found by `POST|GET /api/hccgw/...` headings followed by a `Request URL` line.
- Table rows are found by `name Req.|Opt. Type [Header|Body] description...`. Wrapped lines are appended to the previous row's description, and names split across lines are re-joined.
- JSON examples are cut out by brace matching. Examples that are not valid JSON in the source (comments, missing commas) are kept as-is and fenced as `jsonc`.

After regenerating, review the diff (`git diff docs/reference`). Pay attention to types that wrapped (for example `AcsSnapPicInf o []`) and to tables that span page breaks.
