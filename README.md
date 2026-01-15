# Авторусь — онлайн‑магазин автомобилей (SPA + REST API)

Дипломный проект: SPA на React и backend на Node.js/Express (TypeScript) + PostgreSQL (Prisma) + Redis + RabbitMQ + Docker.

## Структура

- `frontend/` — React 18 + TS + MUI + Styled‑Components + Redux Toolkit + RTK Query + React Router v6
- `backend/` — Express + TS + Prisma + JWT + rate‑limit + (опционально) Redis cache + RabbitMQ publisher
- `docker-compose.yml` — Postgres/Redis/RabbitMQ + сервисы

## Админ‑панель (CRUD + роли)

URL: `http://localhost:5173/admin/login`
