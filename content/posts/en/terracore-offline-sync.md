---
title: "How TerraCore syncs when there is no signal"
date: 2026-10-03
description: "Per-record versions, explicit conflicts and stock adjustments sent as differences: the decisions behind TerraCore's offline mode."
category: "desarrollo"
tags: [terracore, offline-first, sync, architecture]
cover: "/images/posts/sincronizacion-offline-terracore/cover-en.webp"
translationOf: sincronizacion-offline-terracore
---

An app that only works with internet is useless in a pasture. The foreman records a vaccine at six in the morning, with no signal, and expects the data to still be there when they get back to the house.

Saving locally is the easy part. The hard part starts when two devices edit the same thing without having seen each other, and you have to decide which data wins without losing anyone's work.

## What works offline and what does not

Not the whole product is offline-first, and that was a deliberate decision. Animals, supplies, tools, production and vaccines can be recorded without a connection. Crops, finance, sites and the dashboard need one.

The criterion was simple: what gets recorded in the field every day has to be available all the time. What depends on data being consistent right now, like a financial summary, is better not shown than shown stale.

## Save locally, send later

In the browser, data lives in IndexedDB through Dexie. Every write is saved there first and also goes into an outbox, a queue of what is still waiting to be sent. When the signal comes back, the client drains that queue against the server.

That way the screen answers instantly, with or without a network, and sending stops being part of the experience of the person doing the work.

## One version per record

To detect conflicts, each record carries a version number. Any edit bumps it, whether it comes from sync or from the regular API, not only edits made offline.

When the client sends a change, it also sends the version it worked on. The server compares and answers with three lists:

```json
{
  "accepted": [],
  "conflicts": [],
  "rejected": []
}
```

- **accepted:** the change was applied.
- **conflicts:** the record changed on the server since the client's copy. It is not silently overwritten.
- **rejected:** the change is not valid, and the response carries the reason.

The second group is the key. A stale copy that arrives late does not overwrite what someone else already saved: it is flagged as a conflict.

## Not losing what was edited in the meantime

There is an awkward case: the person edits a record while their previous send is still on its way, and the server returns it as a conflict or a rejection.

If the client threw everything away, that last edit would be lost. Instead it keeps it and resends it on top of the copy the server now holds. The latest work of whoever is in front of the screen does not get discarded because of a collision that happened one step earlier.

Rejections, on top of that, are not retried on their own. They are stored in their own local table and the person can only discard them, so an invalid write does not sit in the queue trying to send forever.

## Inventory as a difference, not a value

Here is the example that best explains the problem. Two people adjust the same supply offline: one subtracts 10 kilos because they fed the herd, the other adds 25 because a delivery arrived.

If each one sent the final stock value, the last to sync would erase the other's adjustment. That is why adjustments travel as a difference relative to a base. Subtracting 10 and adding 25 compose, in any order.

The server enforces the same idea: if an absolute quantity arrives from a client whose copy is older than the server's, it is not applied and the record comes back as a conflict.

## Pulling changes without pulling everything

The way back, from server to device, has its own care. Downloads are paged by cursor, so a farm with a lot of history does not have to pull everything at once on a weak connection.

A full download, without a cursor, runs once a day and whenever the person's site permissions change. That download also removes the local rows the server no longer returns, which is how a revoked permission or a deleted record disappears from the device.

And when someone else signs in on the same device, the previous person's local data is wiped. A shared phone on the farm cannot leave another person's work visible.

## What we learned testing this

Sync bugs almost never show up in a happy-path test. They show up with two devices, a half-finished send and a different clock. That is why we test guards and sync with the app's real router and a simulated local database, and every fix of this kind must bring tests that fail without the change.

The rule this work left us is short: in an offline system, a conflict is not an error you hide. It is information you have to show, and the design exists so it never gets lost silently.
