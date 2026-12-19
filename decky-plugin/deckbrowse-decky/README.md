# DeckBrowse — плагин для Decky Loader (SteamOS)

Плагин выводит прямо в боковое меню быстрого доступа (**Quick Access Menu**, кнопка **…** на Steam Deck):
- **Скидки** — свежие скидки из магазина Steam с переходом на страницу игры.
- **Новинки** — новые релизы Steam.
- **Почта** — уведомления и письма из локального ящика **DeckBrowse Почта** (`~/.config/DeckBrowse/mail_digest.json`).

## Установка на Steam Deck
1. Соберите фронтенд плагина:
   ```bash
   cd decky-plugin/deckbrowse-decky
   pnpm install && pnpm build
   ```
2. Скопируйте папку `deckbrowse-decky` в `/home/deck/homebrew/plugins/`.
3. Перезагрузите Decky Loader или нажмите **Reload** в настройках Decky.
4. Откройте быстрое меню кнопкой **…** → иконка **DeckBrowse**.
