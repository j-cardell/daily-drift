#!/usr/bin/env python3
"""Build docs/index.html (a static changelog page) from LOG.md. Standard library only."""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ENTRY = re.compile(r"^## (\d{4}-\d{2}-\d{2}):\s*(.+)$")


def inline(text):
    text = html.escape(text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    # Only allow http(s) and relative links; anything else (e.g. javascript:) stays plain text.
    text = re.sub(
        r"\[([^\]]+)\]\(((?:https?://|\./|/|#)[^)\s]*)\)",
        r'<a href="\2" rel="noopener noreferrer">\1</a>',
        text,
    )
    return text


def body_to_html(lines):
    out, para, in_list = [], [], False

    def flush_para():
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para.clear()

    for line in lines:
        s = line.strip()
        if s.startswith(("- ", "* ")):
            flush_para()
            if not in_list:
                out.append("<ul>")
                in_list = True
            out.append("<li>" + inline(s[2:]) + "</li>")
        elif not s:
            flush_para()
            if in_list:
                out.append("</ul>")
                in_list = False
        else:
            if in_list:
                out.append("</ul>")
                in_list = False
            para.append(s)
    flush_para()
    if in_list:
        out.append("</ul>")
    return "\n".join(out)


def parse(log_text):
    entries, current = [], None
    for line in log_text.splitlines():
        m = ENTRY.match(line)
        if m:
            current = {"date": m.group(1), "title": m.group(2), "body": []}
            entries.append(current)
        elif current is not None:
            current["body"].append(line)
    return entries


PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>daily-drift changelog</title>
<style>
  :root {{ color-scheme: light dark; }}
  body {{ font: 16px/1.6 system-ui, sans-serif; max-width: 42rem; margin: 3rem auto; padding: 0 1rem; }}
  h1 {{ margin-bottom: .25rem; }}
  .sub {{ opacity: .7; margin-top: 0; }}
  article {{ border-top: 1px solid #8884; padding-top: 1rem; margin-top: 1.5rem; }}
  article h2 {{ font-size: 1.15rem; margin: 0; }}
  time {{ opacity: .6; font-size: .9rem; }}
  code {{ background: #8882; padding: .1em .35em; border-radius: 4px; }}
</style>
</head>
<body>
<h1>daily-drift</h1>
<p class="sub">One commit a day, no plan. {count} {noun} so far. <a href="https://github.com/j-cardell/daily-drift">Source</a></p>
{entries}
</body>
</html>
"""


def main():
    entries = parse((ROOT / "LOG.md").read_text(encoding="utf-8"))
    parts = []
    for i, e in enumerate(entries):
        day = len(entries) - i
        parts.append(
            f'<article>\n<time datetime="{e["date"]}">{e["date"]}</time>\n'
            f'<h2>Day {day}: {inline(e["title"])}</h2>\n{body_to_html(e["body"])}\n</article>'
        )
    if not parts:
        parts.append("<p>Nothing yet. Day 1 is coming.</p>")
    count = len(entries)
    page = PAGE.format(
        count=count, noun="day" if count == 1 else "days", entries="\n".join(parts)
    )
    out = ROOT / "docs" / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(page, encoding="utf-8")
    print(f"Wrote {out.relative_to(ROOT)} ({count} entries)")


if __name__ == "__main__":
    main()
