# Коди.АИ MVP

Живое MVP личного кабинета: регистрация/вход, чаты, демо-подписки (Базовая / Продвинутая / Эксклюзивная), ИИ через DeepSeek API.

## Стек

- **Bun** workspaces
- **apps/web** — Vite + React 19 + TanStack Router
- **apps/api** — Hono + Better Auth + Drizzle + SQLite
- **packages/ui** — компоненты + Storybook + Vitest (TDD)
- **packages/shared** — тарифы и Zod-схемы

## Кабинет: 4 зоны разбора

1. **Ваш код** — вставка + «Разобрать» (без длинного промпта); кнопки **Демо: Python / JS / SQL / C++** как на лендинге
2. **Улучшенный вариант** — исправленный код
3. **Сводка** — findings (Критично / Предупреждение / Стиль / Совет) простым языком
4. **Спросить по коду** — вопросы только после разбора (чипы из сценария)

При `DEMO_MODE=true` или пустом `DEEPSEEK_API_KEY` разбор и ответы идут из офлайн-фикстур лендинга — удобно для презентации.

## Быстрый старт

```bash
cd KodiAImvp
cp .env.example .env
# впишите DEEPSEEK_API_KEY=sk-...
bun install
bun run db:migrate
bun run dev
```

- Web: http://localhost:5173  
- API: http://localhost:3001  
- Storybook: `bun run storybook` → http://localhost:6006  

## Скрипты

| Команда | Что делает |
|---------|------------|
| `bun run dev` | API + web |
| `bun run test` | Vitest / bun:test |
| `bun run storybook` | UI stories |
| `bun run e2e` | Playwright smoke |
| `bun run db:migrate` | SQLite schema |

## Демо-оплата

Кнопка «Оформить (демо)» на `/pricing` активирует тариф в БД без реальных платежей. Контракт готов под ЮKassa позже (`subscription.source = demo`).

## Лимиты сообщений / сутки

| Тариф | Лимит |
|-------|-------|
| Пробный (без подписки) | 5 |
| Базовая | 20 |
| Продвинутая | 100 |
| Эксклюзивная | 500 |

## DeepSeek

Ключ только на сервере (`DEEPSEEK_API_KEY`). Без ключа чат вернёт понятную ошибку 503, процесс не падает.

Смена провайдера (Z.ai / GigaCode OpenAI-compatible): поменяйте `DEEPSEEK_BASE_URL` и `DEEPSEEK_MODEL`.

## Безопасность

- Better Auth: httpOnly cookie sessions, CSRF/origin, min password 8
- CORS только `WEB_ORIGIN`
- Secure headers (Hono)
- Zod на мутациях
- In-memory rate limit на auth/chat (single-process)

## Бренд

Токены и тон из лендинга Коди.АИ: cyan `#00b8e6`, Poppins / Inter / JetBrains Mono.
