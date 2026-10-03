---
title: "TerraCore adapts to every operation, not the other way around"
date: 2026-10-03
description: "Operation type, sites, roles and approved exports: how TerraCore adjusts what each person on a farm sees and what they are allowed to do."
category: "producto"
tags: [terracore, product, agribusiness, permissions]
cover: "/images/posts/terracore-se-adapta-a-cada-operacion/cover-en.webp"
translationOf: terracore-se-adapta-a-cada-operacion
---

Two farms in the same town can operate very differently. One lives off cattle, another off crops, and a third mixes both. Each has its own sites, its foreman, its administrator and someone who only needs to look at the numbers.

A system that treats them all the same ends up getting in everyone's way. That is why, at TerraCore, a good part of the product work is not about adding screens but about deciding what each person sees, what they can touch and what needs approval.

## What an operation sees depends on what it does

Each account declares its operation type: livestock, crops or mixed. That setting, and nothing else, decides which modules show up in the menu.

- **Livestock:** sees Animals and Animal health, and does not see Crops.
- **Crops:** sees Crops, and does not see Animals or Animal health.
- **Mixed:** sees everything. It is the default.

It looks like a small detail, but it changes how the product feels. A crop farm has no reason to walk through a menu of cattle modules it will never open, and a cattle farm does not need to stare at an empty list of crops.

## Sites: separating what you look at, not just what you store

An operation with several locations needs to see one at a time and also the whole. TerraCore handles both with the active site.

When you pick a site, every data source on that screen is filtered by it and a badge says so, so nobody reads a total thinking it covers the whole farm when it covers a single pen. Views that are naturally about the whole operation, such as the financial history and the suppliers, are always shown consolidated.

On top of that, each person can have permissions per site. Someone with assigned sites only works with those, and the account administrator without restrictions can write to all of them. It is the same logic we follow when reviewing every new listing: if the data belongs to a site, the site permission is enforced on the server, not just in what the screen decides to show.

## Roles with three levels of trust

In a mid-sized operation not everyone needs the same access, and handing it to everyone for convenience is a risk we do not have to take.

| Role | What they do |
|---|---|
| Administrator | Controls the account: users, sites and permissions |
| Operator | Records and checks day-to-day data |
| Collaborator | Read-only, cannot edit anything |

Within the operator role there is a small rule that prevents honest mistakes: whoever records an inventory movement can correct it, but only their own and only for a short while. Once that window closes, the movement stays as history and is not rewritten.

## Exporting with approval

Taking data out of the platform is a decision, not a button. Exports go through an approval flow, and that rule is the same for every module and every role, administrators included. The read-only role cannot export.

The same care applies in the other direction: CSV import exists to load what a farm already kept in spreadsheets. Each module that supports it ships its own template, and the ones for supplies and tools accept an optional column with the site name. If it is empty or missing, the record lands in the active site.

We also make sure the trip works both ways. The animal health export uses the animal code, so the file can be imported again without translating identifiers by hand.

## An alert with a clear rule

One rule looks minor and is not: a supply is flagged as low when its quantity is strictly below the minimum you defined. If it sits exactly at the minimum, it still counts as fine.

A single criterion, the same on every screen, keeps an alert from showing up in one place and not in another. When a farm decides when to buy feed, the warning has to always mean the same thing.

## What stays at the center

None of this is about giving TerraCore more options. It is about giving it less noise: each person sees what is theirs, each piece of data has an owner and anything sensitive goes through a locked door.

When the platform adapts to the operation, the team uses it. And a system that gets used every day is the only one that really leaves reliable data behind.
