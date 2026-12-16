---
title: Making sure someone can always administer
project: larimar
summary: Two administrators removing each other's role at the same time could leave the system with nobody able to manage users.
result: The operations that decide who administers go one at a time and decide on freshly read data. A test against a real PostgreSQL has two administrators demoting each other at once.
tags: [.NET, Concurrency, PostgreSQL, Testing]
order: 20
---

## Context

Larimar does not allow deactivating or demoting the last active user whose role can manage users. Without that rule, one mistake would leave the installation with nobody able to grant access.

## Problem

The security review pointed out a race. If two administrators demote each other at once, each operation can decide on data the other is about to change, and the system ends up with no administrator even though the rule was checked both times.

## Diagnosis

There were two problems, one inside the other:

- The operations that decide who administers could overlap.
- Even if they waited their turn, the request had already read the user and their role when authenticating. Deciding on that read meant deciding on stale data.

## Solution

- The operations that decide who administers take the same transaction lock and go one at a time.
- After waiting for the lock, the operation forgets what the request read when authenticating and reads from the database again.
- The rule became more precise. There is always one free Administrator left, meaning an active user with that role and no assigned branch. The last one cannot be demoted, deactivated or tied to a branch.
- A password hash is computed before taking the lock, not while holding it.

## Result

A test against a real PostgreSQL has two administrators demoting each other at once. A later review found another spot where a permission was not re-read after waiting for the lock, and it was fixed with its own test.
