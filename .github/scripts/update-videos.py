#!/usr/bin/env python3
"""Rewrite the videos block in README.md with the newest uploads on YouTube.

Reads the channel's public feed, so it needs no key. Run by
.github/workflows/readme-videos.yml, or by hand:

    python3 .github/scripts/update-videos.py
"""
import html
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

CHANNEL_ID = "UCsPujTqMQ6zgAAVD_wrQbxQ"
COUNT = 3
START, END = "<!-- VIDEOS:START -->", "<!-- VIDEOS:END -->"
NS = {"atom": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}
README = Path(__file__).resolve().parents[2] / "README.md"


def latest():
    # "UULF" plus the channel id without its "UC" is the channel's playlist of
    # full-length uploads, so Shorts stay out of the list.
    url = f"https://www.youtube.com/feeds/videos.xml?playlist_id=UULF{CHANNEL_ID[2:]}"
    with urllib.request.urlopen(url, timeout=30) as response:
        feed = ET.fromstring(response.read())
    videos = []
    for entry in feed.findall("atom:entry", NS):
        video_id = entry.findtext("yt:videoId", namespaces=NS)
        title = entry.findtext("atom:title", namespaces=NS) or ""
        # Titles on YouTube end in hashtags; the README shows the title alone.
        title = re.sub(r"(\s+#\w+)+\s*$", "", title).strip()
        if video_id and re.fullmatch(r"[\w-]{11}", video_id) and title:
            videos.append((video_id, title))
    return videos[:COUNT]


def block(videos):
    width = 100 // COUNT
    cells = []
    for video_id, title in videos:
        link = f"https://www.youtube.com/watch?v={video_id}"
        name = html.escape(title, quote=True)
        cells.append(
            f'<td width="{width}%" valign="top"><a href="{link}">'
            f'<img src="https://i.ytimg.com/vi/{video_id}/mqdefault.jpg" alt="" width="100%"></a><br>'
            f'<a href="{link}">{name}</a></td>'
        )
    return "\n<table>\n<tr>\n" + "\n".join(cells) + "\n</tr>\n</table>\n"


def main():
    videos = latest()
    if len(videos) < COUNT:
        sys.exit(f"Only {len(videos)} videos in the feed; README left as it is.")
    text = README.read_text(encoding="utf-8")
    if START not in text or END not in text:
        sys.exit("README.md has no videos block.")
    head, rest = text.split(START, 1)
    tail = rest.split(END, 1)[1]
    updated = head + START + block(videos) + END + tail
    if updated != text:
        README.write_text(updated, encoding="utf-8")
        print("README.md updated.")
    else:
        print("No change.")


if __name__ == "__main__":
    main()
