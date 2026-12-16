---
title: DriveBetter
tagline: Personal finance for couples and households, with a Dominican tax engine, offline mode and an AI assistant.
summary: A shared-finance mobile app that works offline, with a Laravel API deployed on Docker. The API computes net salary under Dominican Republic rules (SFS, AFP and progressive income tax), and an assistant built on Claude drafts the transactions you describe in plain language without saving anything on its own.
status: production
role: Full-stack and mobile development, deployment
stack: [Laravel 13, PHP 8.4, Sanctum, MariaDB, Docker Compose, GitHub Actions, Claude API, Ionic 9, Angular 20, Capacitor 8, Kotlin, RxJS, PHPUnit]
highlights:
  - Weekly, biweekly or monthly net salary, with incentives in six frequencies, SFS and AFP deductions, dependents and custom deductions.
  - Income tax from a yearly progressive scale stored in the database, never hard-coded, with explicit warnings instead of silently wrong results.
  - Works offline. Creates, edits and deletes are queued on the phone and synced when the network returns, without duplicating anything.
  - Shared households, budgets per category, recurring payments with reminders on the phone, and shopping lists that end as a single expense with the receipt photo.
  - An assistant on Claude Haiku 5.5 that drafts income and expenses described in plain language and answers questions about the user's numbers. It never saves anything without confirmation.
  - Accounts confirmed by email with 6-digit codes, of which only the HMAC is stored. They expire after 15 minutes and are voided on the fifth failed attempt.
  - The API runs in three Docker containers. Every change on the main branch runs the tests and deploys itself, with an encrypted backup before migrating.
  - Android AppFunctions and deep links to record an expense from the system assistant without opening the app.
metrics:
  - { value: '226', label: 'API tests' }
  - { value: '245', label: 'app tests' }
  - { value: '3', label: 'containers in production' }
order: 4
---

## Calculation design

SFS and AFP rates and the income tax scale live in tables versioned by year, so a change in the law is a new record and not a deployment. The conversion factors between pay frequencies have a single source of truth, and the tax catalog is cached so it is not queried several times per calculation.

## Offline first

Every transaction carries an identifier generated on the phone, so sending it again does not duplicate it. The receipt photo travels in the same JSON as the expense, which is why it also works with the offline queue. Shopping lists and their items follow the same approach and go up in a single batch when the network returns.

## Deployment

The API runs in three containers (PHP-FPM, nginx and MariaDB) behind the server's reverse proxy, under a sub-path of a domain that already served another application. The server sits on a private network, so the deployment is run by a self-hosted runner that only opens outbound connections. That runner has no general privileges. The only thing it can run as administrator is the installed deployment script.
