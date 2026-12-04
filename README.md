# ПУТЬ

Христианская цифровая платформа — Вера. Молитва. Единство.

Android · iOS · Web · NestJS API · PostgreSQL · Monorepo (pnpm + Turborepo)

## Требования

| Инструмент                     | Версия     | Зачем                           |
| ------------------------------ | ---------- | ------------------------------- |
| Node.js                        | ≥ 20 LTS   | runtime                         |
| pnpm                           | ≥ 9        | пакетный менеджер монорепо      |
| Git                            | ≥ 2.40     | контроль версий                 |
| Docker Desktop / Docker Engine | актуальная | локальная БД PostgreSQL + Redis |

## Быстрый старт

### 1. Клонирование и установка зависимостей

```bash
git clone https://github.com/trakun178/PUT.git
cd PUT
pnpm install
```

### 2. Локальная инфраструктура (PostgreSQL + Redis)

```bash
docker compose up -d
docker compose ps   # ожидаем healthy для put-postgres и put-redis
```

### 3. Переменные окружения

```bash
cp .env.example .env
```

Отредактируй `.env`, если нужно. Dev-значения из `.env.example` подходят для локальной работы «из коробки».

### 4. Запуск приложений

Каждое приложение — в своём терминале:

```bash
pnpm --filter @put/api run start:dev       # API → http://localhost:4000
pnpm --filter @put/web run dev             # Web → http://localhost:3000
pnpm --filter @put/admin run dev           # Admin → http://localhost:3002
pnpm --filter @put/mobile run start        # Mobile → Metro + QR (Expo Go)
```

### 5. Проверки качества

```bash
pnpm lint          # ESLint
pnpm typecheck     # TypeScript strict
pnpm build         # сборка всех пакетов и приложений
pnpm test          # unit/integration (когда появятся)
```

## Структура репозитория

```
apps/
  mobile/            Expo (React Native) — Android + iOS
  web/               Next.js — публичный сайт и веб-приложение
  admin/             Next.js — административная панель
  api/               NestJS — backend API
packages/
  design-tokens/     цвета, отступы, типографика, темы
  types/             общие TypeScript-типы
  validation/        схемы Zod (валидация ввода)
  api-client/        типобезопасный клиент API
  i18n/              локализация ru/en (заполняется на Этапе 4)
  ui/                общие UI-компоненты (заполняются на Этапе 4)
  config/            общие константы конфигурации
infra/
  docker/            вспомогательные файлы контейнеров
  scripts/           скрипты разработки
docs/                спецификации, ADR, планы
.github/workflows/   CI (GitHub Actions)
```

## Особенности по ОС

### Windows 11

- Используй PowerShell или Windows Terminal.
- Для цепочки команд разделяй через `;` (не `&&` в PowerShell 5.1): `pnpm build; pnpm lint`.
- Docker Desktop должен использовать бэкенд WSL 2.
- Если антивирус блокирует установку Docker — добавь исключение для папки Docker.

### macOS

```bash
brew install node pnpm docker
docker desktop   # или OrbStack как альтернатива
```

Все команды идентичны Linux.

### Linux (Ubuntu 22.04+)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs
corepack enable && corepack prepare pnpm@latest --activate
sudo apt-get install -y docker.io docker-compose-v2
sudo usermod -aG docker "$USER"   # перелогиниться
```

## Статус проекта

| Этап | Название                     | Статус       |
| ---- | ---------------------------- | ------------ |
| 1    | Аудит и план                 | ✅ завершён  |
| 2    | Монорепозиторий              | ✅ завершён  |
| 3    | Backend и БД                 | 🔄 следующий |
| 4    | Локализация и дизайн-система | ⬜           |
| 5    | Гостевой режим и авторизация | ⬜           |
| 6    | Библия                       | ⬜           |
| 7    | Личные функции               | ⬜           |
| 8    | Главная и админ-панель       | ⬜           |
| 9    | Тестирование и релиз         | ⬜           |

Подробности: `docs/IMPLEMENTATION_PLAN.md`, `docs/DECISIONS.md`, `docs/TZ_Codex.md`.

## Лицензия

Проприетарная (до принятия решения владельцем). Тексты Библии используются только с подтверждёнными правами правообладателя.
