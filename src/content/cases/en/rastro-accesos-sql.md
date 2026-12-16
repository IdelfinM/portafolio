---
title: An access trail that does not depend on the application
project: larimar
summary: The audit log recorded access changes made from the program, but not the ones someone made directly in the database.
result: Every change to a role, permission, password or workstation leaves an entry written by the database itself, whether the application makes it or someone does it through SQL. Tests try to evade it under the service's role, and the limit of the guarantee is documented.
tags: [.NET, PostgreSQL, Security, Auditing, Database]
order: 18
---

## Context

Larimar controls access with roles and per-action permissions. Every access change made by the application lands in an audit log, with the user and the workstation that made it.

## Problem

That log only saw what went through the application. Anyone with access to the database could change a user's role, grant permissions to a role or replace a password with a SQL statement, and no entry was left.

## Diagnosis

The logging lived in the service's code, so it only covered the paths the service knew about. To cover the rest, the trail had to be written by the database.

The first version of the triggers went through a security review, which found one high-severity issue: the functions ran with their owner's privileges instead of the privileges of whoever ran the statement.

## Solution

- PostgreSQL triggers write to the log every new user and every change of role, branch, status, password or username. For the password, the entry says that it changed, never the hash.
- They also cover permissions granted to or withdrawn from a role, roles being renamed or deleted, and workstations being registered or having their branch, secret or status changed.
- They always fire. When the application writes, two entries are left: the database's, with no actor and the database session as the reason, and the application's, with user and workstation.
- The functions no longer run with their owner's privileges, they pin their `search_path` and they use qualified types.
- A session does not allow its user, workstation or token to be changed, and a revoked session cannot be reactivated.

## Result

Tests repeat under the service's role what the service writes every day and try to evade the trail, including one that plants a temporary type and cast. A second review confirmed the high-severity issue closed.

The guarantee has a limit, and it is written down: the database owner or a superuser can disable the triggers.
