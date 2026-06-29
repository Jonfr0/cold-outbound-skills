#!/usr/bin/env python3
"""Scaffold and validate reply-bot onboarding profiles."""

from __future__ import annotations

import argparse
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


DEFAULT_BASE_DIR = Path("~/cold-email-ai-skills/profiles").expanduser()
REQUIRED_FILES = ("offer.md", "icp.md", "voice.md", "config.json", "meta.json")
CONFIG_TOP_LEVEL_KEYS = {"booking", "escalation", "classification"}
BOOKING_PROVIDERS = {"calendly", "cal.com"}
APPROVER_CHANNELS = {"slack", "email", "telegram", "github_issue"}
SCHEMA_SOURCE = "positive-reply-scoring skill (11-label schema)"
VOICE_SOURCES = {"samples", "questionnaire"}
STATUSES = {"draft", "ready"}


def slugify(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.strip().lower()).strip("-")
    if not slug:
        raise ValueError("Client slug cannot be empty.")
    return slug


def utc_now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def profile_dir(base_dir: Path, client_slug: str) -> Path:
    return base_dir.expanduser() / slugify(client_slug) / "reply-bot"


def load_json(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def write_json(path: Path, data: dict[str, Any]) -> None:
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def write_if_missing(path: Path, content: str) -> None:
    if not path.exists():
        path.write_text(content, encoding="utf-8")


def command_init(args: argparse.Namespace) -> int:
    client_slug = slugify(args.client_slug or args.display_name)
    target = profile_dir(args.base_dir, client_slug)

    if target.exists() and any(target.iterdir()) and not args.force:
        print(f"ERROR: {target} already exists and is not empty. Re-run with --force to add missing files.", file=sys.stderr)
        return 1

    target.mkdir(parents=True, exist_ok=True)
    write_if_missing(
        target / "offer.md",
        "# Offer\n\n## What they sell\n\nNot provided.\n\n## Pricing posture\n\nNot provided.\n\n## Proof that can be cited\n\nNo proof provided yet.\n\n## Common objections\n\n- Not provided.\n",
    )
    write_if_missing(
        target / "icp.md",
        "# ICP\n\n## Best-fit prospects\n\nNot provided.\n\n## Segments to handle differently\n\nNone provided.\n\n## Hard disqualifiers\n\n- Not provided.\n",
    )
    write_if_missing(
        target / "voice.md",
        "# Voice\n\n## Source\n\nQuestionnaire-derived. No real sent samples were available during onboarding.\n\n## Questionnaire-derived voice guide\n\nNot provided.\n\n## Do\n\n- Not provided.\n\n## Don't\n\n- Not provided.\n\n## Upgrade note\n\nThis voice guide was derived from a questionnaire, not real sent samples. Replace or supplement it with 3 to 5 real prospect replies as soon as possible.\n",
    )
    write_json(
        target / "config.json",
        {
            "booking": {
                "provider": "calendly",
                "link": "",
                "meeting_length_mins": 30,
                "availability_rules": "Not provided",
            },
            "escalation": {
                "approver_channel": "email",
                "approver_target": "",
                "auto_send_allowed": [],
                "always_escalate": ["pricing", "objections", "custom_questions", "anything_below_confidence"],
            },
            "classification": {
                "schema_source": SCHEMA_SOURCE,
                "confidence_threshold": 0.7,
            },
        },
    )
    write_json(
        target / "meta.json",
        {
            "client_slug": client_slug,
            "display_name": args.display_name,
            "created_at": utc_now(),
            "onboarded_by": args.onboarded_by,
            "status": "draft",
            "voice_source": "questionnaire",
        },
    )
    print(target)
    return 0


def command_validate(args: argparse.Namespace) -> int:
    target = args.profile_dir.expanduser()
    errors: list[str] = []

    for file_name in REQUIRED_FILES:
        if not (target / file_name).exists():
            errors.append(f"Missing required file: {file_name}")

    if errors:
        return report_errors(errors)

    try:
        config = load_json(target / "config.json")
        meta = load_json(target / "meta.json")
    except json.JSONDecodeError as error:
        return report_errors([f"Invalid JSON: {error}"])

    if set(config.keys()) != CONFIG_TOP_LEVEL_KEYS:
        errors.append(f"config.json top-level keys must be {sorted(CONFIG_TOP_LEVEL_KEYS)}")

    booking = config.get("booking", {})
    if booking.get("provider") not in BOOKING_PROVIDERS:
        errors.append("booking.provider must be calendly or cal.com")
    if not isinstance(booking.get("meeting_length_mins"), int):
        errors.append("booking.meeting_length_mins must be an integer")

    escalation = config.get("escalation", {})
    if escalation.get("approver_channel") not in APPROVER_CHANNELS:
        errors.append("escalation.approver_channel must be slack, email, telegram, or github_issue")
    if not isinstance(escalation.get("auto_send_allowed"), list):
        errors.append("escalation.auto_send_allowed must be a list")
    if not isinstance(escalation.get("always_escalate"), list):
        errors.append("escalation.always_escalate must be a list")

    classification = config.get("classification", {})
    if classification.get("schema_source") != SCHEMA_SOURCE:
        errors.append("classification.schema_source must reference positive-reply-scoring")
    threshold = classification.get("confidence_threshold")
    if not isinstance(threshold, (int, float)) or not 0 <= threshold <= 1:
        errors.append("classification.confidence_threshold must be a number between 0 and 1")

    if meta.get("status") not in STATUSES:
        errors.append("meta.status must be draft or ready")
    if meta.get("voice_source") not in VOICE_SOURCES:
        errors.append("meta.voice_source must be samples or questionnaire")

    voice_text = (target / "voice.md").read_text(encoding="utf-8")
    if meta.get("voice_source") == "samples" and ("## Verbatim examples" not in voice_text or "```text" not in voice_text):
        errors.append("voice.md must include raw fenced examples when voice_source is samples")
    if meta.get("voice_source") == "questionnaire" and "## Upgrade note" not in voice_text:
        errors.append("voice.md must include an upgrade note when voice_source is questionnaire")

    if errors:
        return report_errors(errors)

    print(f"Valid reply-bot profile: {target}")
    return 0


def report_errors(errors: list[str]) -> int:
    for error in errors:
        print(f"ERROR: {error}", file=sys.stderr)
    return 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description=__doc__)
    subparsers = parser.add_subparsers(dest="command", required=True)

    init = subparsers.add_parser("init", help="Create a blank reply-bot profile.")
    init.add_argument("--display-name", required=True)
    init.add_argument("--client-slug")
    init.add_argument("--onboarded-by", default="Not provided")
    init.add_argument("--base-dir", type=Path, default=DEFAULT_BASE_DIR)
    init.add_argument("--force", action="store_true")
    init.set_defaults(func=command_init)

    validate = subparsers.add_parser("validate", help="Validate a reply-bot profile directory.")
    validate.add_argument("--profile-dir", type=Path, required=True)
    validate.set_defaults(func=command_validate)

    return parser


def main() -> int:
    parser = build_parser()
    args = parser.parse_args()
    try:
        return args.func(args)
    except Exception as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
