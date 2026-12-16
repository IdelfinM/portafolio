---
title: Larimar
tagline: Desktop accounting and back-office system for Dominican businesses.
summary: A replacement for a legacy Visual FoxPro system, covering invoicing, inventory, receivables and payables, and accounting. Workstations never touch the database; everything goes through a central Windows service, which requires a permission for every operation.
status: development
role: Architecture and development
stack: [C#, .NET 10, Avalonia, MVVM, ASP.NET Core, EF Core, PostgreSQL 17, xUnit, Testcontainers]
highlights:
  - Guided setup that configures the company, branch, workstation and administrator.
  - Cash or credit invoices, with or without a fiscal receipt number (NCF), with PDF output and 80 mm thermal receipts over network or USB. The live total is computed by the service with the same code that issues the invoice.
  - Inventory ledger with immutable movements, average cost and reversals; accounts receivable and NCF sequence control.
  - Roles and per-action permissions, with six built-in roles and an editable matrix of thirteen modules by four actions (view, create, edit and void). Every endpoint declares the permission it requires.
  - Users managed from the application, with role, assigned branch, deactivation and reactivation, and password resets that require a reason and notify the affected user.
  - An access trail written by the database itself. A change to a role, permission, password or workstation lands in the log even when it is made through SQL.
  - A single .exe installer creates the database, runs migrations, creates a least-privilege role and registers the service.
  - Security log, lockout after failed attempts, temporary passwords that expire, and the workstation secret protected with DPAPI.
  - Command-line access recovery tool that logs who used it.
metrics:
  - { value: '867', label: 'automated tests' }
  - { value: '6', label: 'Clean Architecture projects' }
  - { value: '0', label: 'warnings allowed in the build' }
featured: true
order: 3
---

## Architecture

The solution follows Clean Architecture across six projects: Domain, Application, Infrastructure, Service, Contracts and Client. Architecture tests check that no layer depends on one it shouldn't, so the rule can't erode by accident.

Infrastructure tests start a real PostgreSQL with Testcontainers instead of an in-memory stand-in. The build treats warnings as errors and runs SonarAnalyzer.

## Permissions and security

The service checks the permission on every request and reads the role from the database each time, so narrowing a role takes effect on the next request. Whatever the client hides or disables on screen is only a courtesy. A test compares the endpoint-to-permission table with the real routing metadata, and every built-in role is tested against the endpoints over HTTP.

Work lands through pull requests, following the steps of the plan. Each one goes through a security review before merging. Findings are fixed with a test that pins them down, and whatever is accepted as debt is written in the pull request itself.

**Next phase:** electronic invoicing (e-CF), signing the XML with a PKCS#12 certificate kept only on the server, and a submission queue to the tax authority (DGII) with retries.
