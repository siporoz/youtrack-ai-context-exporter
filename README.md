# YouTrack AI Context Exporter

Расширение для Chrome, которое добавляет кнопку `Copy AI Context` на страницу задачи YouTrack и копирует контекст задачи в Markdown-формате, удобном для передачи в ChatGPT, Claude, Cursor и другие LLM-инструменты.

## Что делает расширение

На странице задачи YouTrack расширение добавляет кнопку:

```text
Copy AI Context
```

После клика расширение получает данные задачи через YouTrack REST API и копирует в буфер обмена Markdown с контекстом:

- ключ и название задачи;
- URL;
- статус;
- assignee и reporter;
- даты создания и обновления;
- теги;
- описание;
- custom fields;
- связанные задачи;
- комментарии;
- вложения.

## Поддерживаемые URL

Расширение работает на страницах конкретных задач:

```text
https://track.example.com/issue/PROJECT-123
https://track.example.com/issues/PROJECT-123
```

На других страницах кнопка не отображается.

## Установка для разработки

```bash
npm install
npm run build
```

После сборки загрузите расширение в Chrome:

1. Откройте `chrome://extensions`.
2. Включите `Developer mode`.
3. Нажмите `Load unpacked`.
4. Выберите папку `dist` внутри проекта.

Важно: нужно выбирать именно папку `dist`, а не корень проекта.

## Разработка

```bash
npm run dev
```

Команда запускает сборку в watch-режиме. После изменений в коде нужно обновить расширение на странице `chrome://extensions` и перезагрузить страницу YouTrack.

Проверка типов и production-сборка:

```bash
npm run typecheck
npm run build
```

## Авторизация YouTrack

Расширение сначала пробует использовать текущую браузерную сессию YouTrack.

На некоторых инсталляциях YouTrack REST API возвращает `401 Unauthorized`, даже если пользователь авторизован в интерфейсе. В этом случае расширение попросит вставить YouTrack permanent token.

Permanent token можно создать в YouTrack:

1. Нажмите на свой аватар в YouTrack.
2. Откройте `Profile`.
3. Перейдите во вкладку `Account Security`.
4. Найдите `Permanent Tokens`.
5. Создайте новый token.
6. Для scope выберите `YouTrack`.
7. Скопируйте token сразу после создания.

Официальная документация JetBrains:  
https://www.jetbrains.com/help/youtrack/devportal/Manage-Permanent-Token.html

## Безопасность и приватность

- Расширение не содержит встроенных токенов, паролей или приватных URL.
- Введенный YouTrack token хранится только локально в `chrome.storage.local`.
- Token используется только для запросов к текущему origin YouTrack.
- Контекст задачи копируется только в локальный буфер обмена пользователя.
- Расширение не отправляет данные задачи на сторонние серверы.

## Permissions

В MVP используются permissions:

```json
{
  "permissions": ["clipboardWrite", "storage"],
  "host_permissions": ["<all_urls>"]
}
```

`clipboardWrite` нужен для копирования Markdown в буфер обмена.

`storage` нужен для локального хранения YouTrack permanent token.

`<all_urls>` используется в MVP, потому что домен YouTrack заранее неизвестен. В следующей версии это стоит заменить на allowlist доменов через options page.

## Формат результата

Пример Markdown:

```md
# PROJECT-123 - Название задачи

## Meta
- URL: https://track.example.com/issue/PROJECT-123
- Status: In Progress
- Assignee: Ivan Ivanov
- Reporter: Petr Petrov
- Created: 2026-05-06
- Updated: 2026-05-06
- Tags: frontend, bug

## Description
Текст описания задачи.

## Custom Fields
- Type: Bug
- Priority: High
- State: In Progress

## Linked Issues
- relates to PROJECT-124 - Другая задача

## Comments
### 2026-05-06 10:15 - Ivan Ivanov

Текст комментария.

## Attachments
- file.png: https://...
```

## Структура проекта

```text
youtrack-ai-context-exporter/
  manifest.json
  src/
    content.ts
    pageFetchBridge.ts
    api/
      youtrack.ts
    formatters/
      markdown.ts
    utils/
      clipboard.ts
      dom.ts
      issueKey.ts
      pageFetch.ts
      token.ts
  package.json
  tsconfig.json
  vite.config.ts
```

## Ограничения MVP

- Нет popup/options page.
- Домен YouTrack пока не настраивается через UI.
- Token вводится через стандартный browser prompt.
- Compact mode, JSON export и prompt templates пока не реализованы.
- Расширение ориентировано на Chrome и Manifest V3.

## Roadmap

- Options page для allowlist доменов YouTrack.
- Управление сохраненным token через UI.
- Compact Markdown.
- JSON export.
- Шаблоны промптов.
- Кнопки `Open in ChatGPT`, `Copy Cursor Prompt`.
- Настройки включения комментариев, attachments, linked issues и custom fields.

## License

MIT
