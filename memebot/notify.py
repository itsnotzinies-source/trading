"""Notificações: consola e, opcionalmente, Telegram."""
from __future__ import annotations

import logging

import httpx

log = logging.getLogger("memebot")


class Notifier:
    def __init__(self, telegram_token: str = "", telegram_chat_id: str = ""):
        self.token = telegram_token
        self.chat_id = telegram_chat_id

    @property
    def telegram_enabled(self) -> bool:
        return bool(self.token and self.chat_id)

    def send(self, text: str) -> None:
        log.info(text)
        if not self.telegram_enabled:
            return
        try:
            httpx.post(
                f"https://api.telegram.org/bot{self.token}/sendMessage",
                json={"chat_id": self.chat_id, "text": text, "disable_web_page_preview": True},
                timeout=10,
            )
        except httpx.HTTPError as e:
            log.warning("Falha a enviar para o Telegram: %s", e)


class SilentNotifier(Notifier):
    """Não envia nada (usado no replay e nos testes)."""

    def send(self, text: str) -> None:
        pass
