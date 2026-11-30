---
layout: ../../layouts/Article.astro
title: When Docker Desktop and WARP disagree on DNS
description: Narrow down a macOS DNS conflict before changing Docker's UDP networking setting.
date: 2024-04-24
tags: [docker, macos, dns]
---

On macOS, Cloudflare WARP can fail to connect with `CF_DNS_PROXY_FAILURE`: it needs port 53 for its DNS proxy, but the port is already in use. The original report named `mDNSResponder`. That message alone doesn't tell you whether Docker is involved.

## Check whether Docker makes a difference

When it's safe to interrupt local containers, quit Docker Desktop and retry the WARP connection. If WARP still reports the same error, leave Docker's settings alone and follow [Cloudflare's client error guide](https://developers.cloudflare.com/cloudflare-one/team-and-resources/devices/cloudflare-one-client/troubleshooting/client-errors/).

## Try the reversible workaround

If WARP connects with Docker stopped, start Docker Desktop again. In the **Network** section of Docker Desktop's settings, look for **Use kernel networking for UDP**. If it's on, switch it off and apply the change. Reconnect WARP with Docker running, then try resolving a hostname that normally works only on the VPN.

If that doesn't help, restore the previous setting. [Docker's settings reference](https://docs.docker.com/desktop/settings-and-maintenance/settings/#network) notes that the kernel UDP path can be incompatible with VPN software. Using the setting also avoids editing a version-specific JSON file with `sudo`.

[Original report](https://github.com/ricardoleal/kb/blob/main/fix-it/docker/dns-issue-with-vpn.md)
