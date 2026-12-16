---
title: Every scheduled reminder opened a permission screen
project: drivebetter
summary: Two Android pitfalls when scheduling payment reminders, one when rescheduling them and one that only affected the release build.
result: Reminders are scheduled without asking for a permission that was not needed. The signed release APK was checked; it includes the reminder icon and does not declare the exact-alarm permission.
tags: [Mobile, Android, Debugging]
order: 24
---

## Context

DriveBetter notifies on the phone before a recurring payment is due. These are local notifications, scheduled with a Capacitor plugin, and they are rescheduled when the app opens, when the user returns to it, and after a payment is marked or edited.

## Problem

Two failures showed up:

- On Android 12 or later, every reschedule opened the system screen "Alarms & reminders".
- In the release build, the reminder icon went missing.

## Diagnosis

- **Exact alarms by default.** With its default setting, the plugin schedules exact alarms, and for those Android asks for a permission that is granted on that screen. A reminder that the electricity bill is due today does not need to be exact.
- **A resource used only by name.** The release build removes resources nothing references. The reminder icon is used only by its name, so the optimizer treated it as leftover.

## Solution

- Reminders are scheduled as inexact alarms, and the exact-alarm permission was removed from the manifest.
- A keep-rules file (`res/raw/keep.xml`) tells the build to preserve the icon.

## Result

The signed release APK was checked: it includes the reminder icon and does not declare the exact-alarm permission. Reminders are scheduled for 9:00 on the due date and, optionally, one to three days before.
