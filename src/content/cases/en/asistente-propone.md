---
title: An AI assistant that proposes but never saves
project: drivebetter
summary: A chat built on Claude that records expenses described in plain language, without giving the model the ability to write to anyone's finances.
result: In the live test the cards and the figures came out right, and the assistant created no transaction on its own. It is covered by 46 tests that run with no API key and no network.
tags: [Laravel, AI, API design, Security]
order: 22
---

## Context

DriveBetter has a chat to record transactions the way people say them out loud ("put 2 thousand in gas") and to ask about the month's numbers. The model is Claude Haiku 5.5, and the tool loop runs in the Laravel API with Anthropic's official PHP SDK.

## Problem

A language model can misunderstand a sentence. If it can also write, that misunderstanding becomes a false expense in a household's finances. It also had to be settled what it can see, how much it can cost, and what happens when the network fails halfway through a message.

## Diagnosis

The risk was not in the model but in what it was allowed to do. Three decisions bound it: it has no tool that writes, it queries with the same filters as the app, and a retry is harmless.

There was also a constraint from the model itself. Claude returns its reasoning signed and rejects a history in which anything sent earlier has changed, so the history can only grow.

## Solution

- **It proposes, it does not save.** The recording tool validates with the same rules as a normal entry and returns a proposal with an identifier. The app shows it as a card with Save, Edit or Discard, and saving uses the usual endpoint.
- **It sees what the user sees.** The seven tools use the same visibility filters as the app, household included.
- **Retries with no effect.** Every message carries an identifier set by the phone. Retrying with the same one returns the same reply without calling the model again, and saving a proposal twice does not duplicate the transaction.
- **A history that only grows.** The instructions and the tools are fixed, and today's date and the user's categories go in a message inside the conversation. Each turn is stored whole or not at all.
- **Caps.** 6 messages per minute and 40 per day per user, 3 at a time on the server, 5 model calls per message, and 45 seconds.
- **Privacy.** Conversations are stored encrypted and deleted after 30 days. The usage record keeps tokens, not text. The assistant ships switched off and can be enabled for a single account.

## Result

In the live test, with six phrases from the pilot, the cards and the figures came out right, no transaction was created, and "I'll pay the electricity tomorrow" was rejected for having a future date. Each message cost less than a tenth of a US cent.

The 46 new tests use a fake Claude and the real SDK over a simulated HTTP client, so they need no API key and no network.
