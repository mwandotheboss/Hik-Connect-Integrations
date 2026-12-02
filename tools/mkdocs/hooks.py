"""MkDocs hooks for the docs website.

The Markdown in docs/ is written to read well on GitHub first. Two things need adjusting
for the website:

1. Links that leave docs/ (for example ../services/attendance-sms/README.md) or that point
   at a folder are rewritten to the file or folder on GitHub.
2. Pages get a meta description (used by search engines and link previews) from their
   first paragraph, so the Markdown doesn't need front matter, which GitHub would render
   as a table.
"""

import os
import posixpath
import re

REPO_URL = "https://github.com/mwandotheboss/Hik-Connect-Integrations"
BRANCH = "main"

FENCE = re.compile(r"^(```|~~~).*?^\1\s*$", re.M | re.S)
LINK = re.compile(r"(\]\()([^)\s]+)(\))")


def _rewrite_links(text, page, config):
    docs_dir = config["docs_dir"]
    repo_root = os.path.dirname(os.path.abspath(config["config_file_path"]))
    page_dir = posixpath.dirname(page.file.src_uri)

    def fix(match):
        target = match.group(2)
        if re.match(r"^[a-z][a-z0-9+.-]*:", target, re.I) or target.startswith("#"):
            return match.group(0)
        path, _, anchor = target.partition("#")
        if not path:
            return match.group(0)
        resolved = posixpath.normpath(posixpath.join("docs", page_dir, path))
        abs_path = os.path.join(repo_root, *resolved.split("/"))
        inside_docs = resolved == "docs" or resolved.startswith("docs/")
        if inside_docs and os.path.isfile(abs_path):
            return match.group(0)  # MkDocs handles links between pages
        if inside_docs and os.path.isdir(abs_path):
            for index in ("README.md", "index.md"):
                if os.path.isfile(os.path.join(abs_path, index)):
                    new = posixpath.join(path.rstrip("/"), index)
                    return match.group(1) + new + ("#" + anchor if anchor else "") + match.group(3)
        if resolved.startswith(".."):
            return match.group(0)
        kind = "tree" if os.path.isdir(abs_path) else "blob"
        url = f"{REPO_URL}/{kind}/{BRANCH}/{resolved}" + ("#" + anchor if anchor else "")
        return match.group(1) + url + match.group(3)

    # Leave fenced code blocks untouched.
    out, pos = [], 0
    for block in FENCE.finditer(text):
        out.append(LINK.sub(fix, text[pos:block.start()]))
        out.append(block.group(0))
        pos = block.end()
    out.append(LINK.sub(fix, text[pos:]))
    return "".join(out)


def _description(text):
    text = FENCE.sub("", text)
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    for para in re.split(r"\n\s*\n", text):
        para = para.strip()
        if not para or para[0] in "#|<-*!`[" or para.startswith(">") or re.match(r"^\d+\.", para):
            continue
        plain = re.sub(r"!\[[^\]]*\]\([^)]*\)", "", para)
        plain = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", plain)
        plain = re.sub(r"[*_`]", "", plain)
        plain = re.sub(r"\s+", " ", plain).strip()
        if len(plain) < 40:
            continue
        if len(plain) > 160:
            plain = plain[:157].rsplit(" ", 1)[0] + "..."
        return plain
    return None


def on_page_markdown(markdown, page, config, files):
    if not page.meta.get("description"):
        desc = _description(markdown)
        if desc:
            page.meta["description"] = desc
    return _rewrite_links(markdown, page, config)
