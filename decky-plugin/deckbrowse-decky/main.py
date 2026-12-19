import json
import os
import urllib.request
from pathlib import Path
from typing import Any, Dict, List

import decky

MAIL_FILE = Path.home() / ".config" / "DeckBrowse" / "mail_digest.json"


def _format_price(cents: int, currency: str) -> str:
    if not cents:
        return "Бесплатно"
    if currency == "KZT":
        return f"{round(cents / 100)} ₸"
    if currency == "USD":
        return f"${cents / 100:.2f}"
    if currency == "EUR":
        return f"€{cents / 100:.2f}"
    return f"{cents / 100:.2f} {currency}"


def _map_steam_item(raw: Dict[str, Any]) -> Dict[str, Any]:
    app_id = int(raw.get("id", 0))
    currency = str(raw.get("currency", "KZT"))
    final_cents = int(raw.get("final_price", 0) or 0)
    orig_cents = int(raw.get("original_price", final_cents) or final_cents)
    return {
        "id": app_id,
        "name": str(raw.get("name", "")),
        "discountPercent": int(raw.get("discount_percent", 0) or 0),
        "originalPrice": _format_price(orig_cents, currency),
        "finalPrice": _format_price(final_cents, currency),
        "storeUrl": f"https://store.steampowered.com/app/{app_id}/",
    }


class Plugin:
    async def get_steam_feed(self, cc: str = "KZ", lang: str = "russian") -> Dict[str, List[Dict[str, Any]]]:
        url = f"https://store.steampowered.com/api/featuredcategories/?cc={cc}&l={lang}"
        req = urllib.request.Request(url, headers={"User-Agent": "DeckBrowse-Decky/1.0"})
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception as exc:
            decky.logger.error(f"DeckBrowse Steam feed fetch failed: {exc}")
            return {"specials": [], "newReleases": []}

        def dedupe(items: List[Dict[str, Any]], limit: int) -> List[Dict[str, Any]]:
            seen = set()
            result = []
            for item in items:
                mapped = _map_steam_item(item)
                if not mapped["id"] or not mapped["name"] or mapped["id"] in seen:
                    continue
                seen.add(mapped["id"])
                result.append(mapped)
                if len(result) >= limit:
                    break
            return result

        return {
            "specials": dedupe(data.get("specials", {}).get("items", []), 6),
            "newReleases": dedupe(data.get("new_releases", {}).get("items", []), 5),
        }

    async def get_mail_messages(self) -> List[Dict[str, Any]]:
        if not MAIL_FILE.exists():
            return [
                {
                    "id": "welcome",
                    "fromName": "DeckBrowse",
                    "subject": "Добро пожаловать в DeckBrowse Почту",
                    "body": "Откройте DeckBrowse и зарегистрируйте почтовый ящик, чтобы видеть уведомления здесь.",
                    "read": False,
                }
            ]
        try:
            raw = json.loads(MAIL_FILE.read_text(encoding="utf-8"))
            if isinstance(raw, list):
                return raw[:12]
        except Exception as exc:
            decky.logger.error(f"DeckBrowse mail read failed: {exc}")
        return []

    async def _main(self):
        decky.logger.info("DeckBrowse Decky plugin loaded.")

    async def _unload(self):
        decky.logger.info("DeckBrowse Decky plugin unloaded.")
