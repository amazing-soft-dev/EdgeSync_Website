---
title: Why we're building EdgeSync
cardTitle: Why we're building EdgeSync
image: blog-towers
description: Applications still have to work when the network does not.
date: 2026-12-01
author: EdgeSync team
---

Most teams end up building their own sync layer, then spend years hardening it. A message broker moves bytes. It does not reconcile the records an application already saved.

EdgeSync is an embeddable sync engine for applications that run when the link is down. The app writes locally. Changes wait, in order, until a link appears. When two edits collide, the rule you declared decides, or a person does.

The product is pre-release. This post describes what we are building, not a finished release.
