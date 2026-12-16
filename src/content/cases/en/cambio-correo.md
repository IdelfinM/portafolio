---
title: Changing the email should not be enough to take over the account
project: clinica-dental
summary: The email change was immediate, and that turned an open session into a stolen account.
result: The email only changes after it is confirmed from the new address, the previous address gets a notice, and changing the password really does close the other sessions. It is covered by 14 tests.
tags: [Laravel, Security, Sessions]
order: 26
---

## Context

While building the self-service profile of the appointment platform, I reviewed the account flow following OWASP ASVS.

## Problem

The email changed on the spot. With someone else's session open, it was enough to change the email to your own and request "forgot my password" to keep the account, without ever knowing the password.

## Diagnosis

The email is the account's recovery key, so changing it deserves the same care as changing the password.

Reviewing the rest turned up a second gap. Closing the other sessions on a password change was not enough: without rotating the "Remember me" token, a browser holding it would sign back in on its own.

## Solution

- Requesting a new email requires the current password.
- The email does not change yet; it stays pending. The new address gets a signed link valid for 60 minutes, and the current one gets a notice.
- The link is tied to that specific address. Cancelling or requesting another one invalidates earlier links, and on confirmation the system checks again that nobody else has taken the address.
- Changing the password closes the sessions on other devices, revokes tokens, rotates the "Remember me" token and sends an email notice.
- A sessions tab shows device, IP and last activity, and lets the user close the others after entering the password. It never exposes the session identifier, because that is the credential.
- Support impersonation sessions are not listed or closed from there, because impersonation must be invisible to the user.

## Result

Fourteen tests cover the required password, the notices to both addresses, and the link when valid, expired, cancelled and with the address already taken. Every email or password change and every session close-out lands in the audit log.
