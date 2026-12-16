---
title: The tests that could not fail
project: larimar
summary: The desktop client's test harness considered each test finished before it actually was.
result: The harness waits for the end of every test. Fixing it surfaced a real bug that the green tests had been hiding, and it was fixed in the same change.
tags: [.NET, Testing, Debugging]
order: 21
---

## Context

Larimar's client is a desktop application built with Avalonia. Its tests drive the screens in a windowless session, to which each test is sent to run.

## Problem

All the client tests passed, but part of what they asserted was not being checked.

## Diagnosis

Every test is asynchronous. The harness handed it to the session as a function that returns a task, but the method receiving it took it for an ordinary result and did not wait for that task. The test was considered finished at its first real pause, and nothing asserted after that could fail.

## Solution

The harness now waits for the end of every test, so whatever a test asserts after a pause is actually checked.

## Result

The fix surfaced a real bug: the "Password reset" notice was cleared before it was shown. It was fixed in the same change. Since then, a green client test means it ran to the end.
