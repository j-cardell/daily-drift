#!/usr/bin/env python3
"""Guard: refuse a daily commit that is only docs, renames, empty folders or typo fixes.

Run after `git add -A` and before `git commit`. Exits non-zero if the staged change
does not contain enough real code. Standard library only.

Counts only added lines in files that are not documentation or generated output, and
ignores blank lines and comment-only lines. This is a floor, not proof of value: the
BRIEF also requires the log to say what behavior changed and how it was verified.
"""
import subprocess
import sys

MIN_CODE_LINES = 10
MAX_ADDED_LINES = 400
MAX_DELETED_LINES = 250
MAX_CODE_FILES = 8
DOC_SUFFIXES = (".md", ".txt", ".rst", ".svg", ".png", ".jpg", ".gif")
IGNORED_PREFIXES = ()
# docs/index.html is the generated changelog; the rest of docs/ (e.g. docs/app/) may hold the app.
IGNORED_FILES = {"LICENSE", "LOG.md", "ROADMAP.md", "README.md", "BRIEF.md", ".gitignore",
                 "docs/index.html", "scripts/build_changelog.py", "scripts/check_commit.py"}
COMMENT_STARTS = ("#", "//", "/*", "*", "--", "<!--", '"""', "'''")


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout


def main():
    changed = [p for p in git("diff", "--cached", "--name-only", "--diff-filter=AM").splitlines() if p]
    code_files = [
        p for p in changed
        if p not in IGNORED_FILES
        and not p.startswith(IGNORED_PREFIXES)
        and not p.lower().endswith(DOC_SUFFIXES)
    ]
    if not code_files:
        print("FAIL: no code files changed (docs, log, renames and empty folders don't count).")
        return 1

    added = 0
    for path in code_files:
        diff = git("diff", "--cached", "-U0", "--", path)
        for line in diff.splitlines():
            if not line.startswith("+") or line.startswith("+++"):
                continue
            text = line[1:].strip()
            if text and not text.startswith(COMMENT_STARTS):
                added += 1

    if added < MIN_CODE_LINES:
        print(f"FAIL: only {added} real code lines added (need {MIN_CODE_LINES}). "
              "Make a bigger working change; typo and comment edits don't count.")
        return 1

    # Ceiling: one day's code change stays small enough to review in a few minutes.
    # Only code files count; docs, log and the generated changelog don't eat the budget.
    stat = git("diff", "--cached", "--numstat", "--", *code_files).splitlines()
    total_added = total_deleted = 0
    for row in stat:
        a, d, _ = row.split("\t", 2)
        if a != "-":  # "-" means a binary file
            total_added += int(a)
            total_deleted += int(d)
    problems = []
    if total_added > MAX_ADDED_LINES:
        problems.append(f"{total_added} lines added (max {MAX_ADDED_LINES})")
    if total_deleted > MAX_DELETED_LINES:
        problems.append(f"{total_deleted} lines deleted (max {MAX_DELETED_LINES})")
    if len(code_files) > MAX_CODE_FILES:
        problems.append(f"{len(code_files)} code files touched (max {MAX_CODE_FILES})")
    if problems:
        print("FAIL: too big for one day: " + "; ".join(problems) + ". "
              "Cut scope: keep the best part, move the rest to ROADMAP.md.")
        return 1

    print(f"OK: {added} real code lines across {len(code_files)} file(s) "
          f"(+{total_added}/-{total_deleted} total).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
