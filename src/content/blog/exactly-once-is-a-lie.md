---
title: 'Exactly-once is a lie: at-least-once with idempotent apply'
cardTitle: Exactly-once is a lie
image: blog-containers
description: Delivery that can be repeated without a second effect.
date: 2026-12-02
author: EdgeSync team
---

Networks drop bytes and retry them. Promising that a change is delivered once, and only once, does not survive a partition.

EdgeSync aims for at-least-once delivery with idempotent apply. A repeated event is recognized and does not create a second work order or a double-counted part. The status of that behavior is In development, and the site says so wherever the claim appears.

This is a design note, not a test report.
