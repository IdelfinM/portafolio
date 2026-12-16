---
title: The owner got locked out of their own installation
project: larimar
summary: After resetting their password on the server, the owner was stuck in a loop between registering the workstation and signing in.
result: The owner got back in with the fixed version. The workstation is recognized even when Windows changes the order of the network adapters, and the shortcut this opened was offset by making temporary passwords expire.
tags: [.NET, Debugging, Security]
order: 19
---

## Context

In Larimar, every workstation registers with the central service and identifies itself with a machine fingerprint. If someone forgets their password, it is reset on the server with a command-line tool, which sets a temporary one that must be changed.

## Problem

The owner of the installation forgot their credentials and reset the password on the server. Back at the client, they were stuck in a loop: the program sent them to register the workstation, and registration rejected the temporary password.

## Diagnosis

Two failures were chained together:

- **The fingerprint was not stable.** It depended on the first network adapter Windows lists, and that order is not fixed. With another adapter first, the service did not recognize a workstation that was already registered.
- **Registration did not accept temporary passwords.** The way out the client offered was to register the workstation again, and that step rejected exactly the password the reset had just set.

## Solution

- The client presents the fingerprint it remembers and one per adapter, in a deterministic order and up to eight, until the service recognizes one. The one that works is stored encrypted with machine-level DPAPI.
- Workstation registration accepts a temporary password. It still requires valid credentials, the administration permission and an allowed branch.
- That change opens a shortcut: with an administrator's temporary password, a registered workstation is no longer needed as well. It was accepted knowingly and offset in the next change. A temporary password expires after 72 hours by default, and once expired it neither signs in nor registers a workstation.

## Result

With the fixed version installed, the owner got back in. The security review of both parts left no critical or high-severity findings.
