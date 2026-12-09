---
title: 'How we test sync: deterministic simulation and DDIL fault profiles'
cardTitle: How we test sync
image: industrial
description: The tests we intend to run before we call a behavior tested.
date: 2026-12-04
author: EdgeSync team
---

A sync engine has to be tested under the failures it claims to survive: a cut link, a delayed link, a link that lies about what it delivered.

The plan is deterministic simulation and a set of DDIL fault profiles, so the same partition produces the same result every time. That test rig is not what this website runs. We will not publish a "zero lost events" result until a run is real and someone else can repeat it.

Until then, treat every capability status on the site as the claim, and this post as the method we intend to use.
