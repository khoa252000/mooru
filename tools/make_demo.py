#!/usr/bin/env python3
"""Generate a realistic demo backup for Mooru screenshots.

Writes store/demo-backup.json in Mooru's export format
({app, version, exportedAt, sessions}). Import it via the extension's
Import feature (it MERGES, never overwrites) to populate the popup with a
clean, believable session list for store screenshots.

Timestamps are computed relative to "now" at run time, so relative-time
labels in the popup ("5 minutes ago", "yesterday", "3 days ago") look fresh.
Re-run right before capturing screenshots. No dependencies (stdlib only).
"""

import json
import os
import time

NOW_MS = int(time.time() * 1000)
MIN = 60 * 1000
HOUR = 60 * MIN
DAY = 24 * HOUR


def favicon(host: str) -> str:
    # Google's public favicon service — consistent, crisp icons that load
    # online. If offline, the popup falls back to a neutral letter glyph.
    return f"https://www.google.com/s2/favicons?domain={host}&sz=64"


def tab(url: str, title: str) -> dict:
    host = url.split("/")[2]
    return {"url": url, "title": title, "favIconUrl": favicon(host)}


# (name, age-in-ms-ago, [tabs]) — spread across time for natural labels.
SESSIONS = [
    ("Work — Q3 launch plan", 5 * MIN, [
        tab("https://docs.google.com/document/d/1/edit", "Q3 Launch Brief — Google Docs"),
        tab("https://www.notion.so/Launch-checklist", "Launch checklist — Notion"),
        tab("https://linear.app/team/active", "Active cycle — Linear"),
        tab("https://www.figma.com/file/launch", "Launch assets — Figma"),
        tab("https://calendar.google.com/", "Calendar — This week"),
        tab("https://mail.google.com/mail/u/0/", "Inbox (12) — Gmail"),
        tab("https://app.slack.com/client/T/C", "#launch — Slack"),
        tab("https://sheets.google.com/spreadsheets/d/2", "Budget Q3 — Google Sheets"),
    ]),
    ("React + TypeScript deep dive", 3 * HOUR, [
        tab("https://react.dev/learn", "Quick Start — React"),
        tab("https://www.typescriptlang.org/docs/", "Documentation — TypeScript"),
        tab("https://developer.mozilla.org/en-US/docs/Web/API", "Web APIs — MDN"),
        tab("https://github.com/facebook/react/pull/28000", "feat: … by contributor · Pull Request — GitHub"),
        tab("https://stackoverflow.com/questions/tagged/reactjs", "Newest 'reactjs' Questions — Stack Overflow"),
        tab("https://vitejs.dev/guide/", "Getting Started — Vite"),
        tab("https://www.npmjs.com/package/zod", "zod — npm"),
        tab("https://tanstack.com/query/latest", "TanStack Query"),
        tab("https://web.dev/articles/", "Articles — web.dev"),
    ]),
    ("Japan trip \U0001F5FE", 8 * HOUR, [
        tab("https://www.booking.com/city/jp/kyoto.html", "Kyoto hotels — Booking.com"),
        tab("https://www.airbnb.com/s/Tokyo--Japan", "Tokyo stays — Airbnb"),
        tab("https://www.google.com/maps/place/Kyoto", "Kyoto — Google Maps"),
        tab("https://en.wikipedia.org/wiki/Kyoto", "Kyoto — Wikipedia"),
        tab("https://www.japan-guide.com/e/e2164.html", "Japan Rail Pass — japan-guide.com"),
        tab("https://www.reddit.com/r/JapanTravel/", "r/JapanTravel"),
        tab("https://www.tripadvisor.com/Tourism-Kyoto", "Kyoto Tourism — Tripadvisor"),
    ]),
    ("Reading list", 1 * DAY, [
        tab("https://news.ycombinator.com/", "Hacker News"),
        tab("https://www.theverge.com/", "The Verge"),
        tab("https://arstechnica.com/", "Ars Technica"),
        tab("https://www.nytimes.com/", "The New York Times"),
        tab("https://stratechery.com/", "Stratechery by Ben Thompson"),
        tab("https://longform.org/", "Longform"),
        tab("https://www.wired.com/", "WIRED"),
    ]),
    ("Client — Acme rebrand", 2 * DAY, [
        tab("https://www.figma.com/file/acme", "Acme rebrand — Figma"),
        tab("https://www.dropbox.com/home/Acme", "Acme — Dropbox"),
        tab("https://meet.google.com/abc-defg-hij", "Acme sync — Google Meet"),
        tab("https://miro.com/app/board/acme/", "Acme moodboard — Miro"),
        tab("https://mail.google.com/mail/u/0/#label/Acme", "Acme — Gmail"),
        tab("https://coolors.co/palette", "Acme palette — Coolors"),
    ]),
    ("Weekend recipes", 5 * DAY, [
        tab("https://www.seriouseats.com/recipes", "Recipes — Serious Eats"),
        tab("https://cooking.nytimes.com/", "NYT Cooking"),
        tab("https://www.youtube.com/results?search_query=ramen", "ramen — YouTube"),
        tab("https://www.allrecipes.com/", "Allrecipes"),
        tab("https://www.bonappetit.com/", "Bon Appétit"),
    ]),
]


def build() -> dict:
    sessions = []
    for i, (name, ago, tabs) in enumerate(SESSIONS):
        created = NOW_MS - ago
        sessions.append({
            # Deterministic, clearly-demo ids so re-imports update in place
            # (merge by id) instead of piling up duplicates.
            "id": f"demo-{i+1}-{created}",
            "name": name,
            "createdAt": created,
            "tabs": tabs,
        })
    return {"app": "Mooru", "version": 1, "exportedAt": NOW_MS, "sessions": sessions}


def main() -> None:
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = os.path.join(root, "store", "demo-backup.json")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(build(), f, ensure_ascii=False, indent=2)
    total_tabs = sum(len(s) for _, _, s in SESSIONS)
    print(f"Wrote {out}: {len(SESSIONS)} sessions, {total_tabs} tabs.")


if __name__ == "__main__":
    main()
