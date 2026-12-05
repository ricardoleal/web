---
layout: ../../layouts/Article.astro
title: "Terragrunt workshop: From Copied Directories to Clean Terragrunt"
description: Hands-on Terragrunt workshop moving from duplicated Terraform directories to shared configuration, dependency graphs, and a local AWS-shaped environment.
date: 2026-12-03
tags: [terragrunt, terraform, aws]
---

It usually starts innocently. You write some Terraform for `dev`, it works, and someone asks for `prod`. The fastest answer is `cp -r dev prod`, a quick find-and-replace on a few names, and you move on. A month later there's a `staging` copy too, each directory has drifted in its own direction, and a one-line provider upgrade means editing the same block in three places and hoping you didn't miss one. The copies were cheap; keeping them identical is not.

This Terragrunt workshop is about climbing out of that hole — and understanding the tools well enough that you don't dig it again.

## What is Terraform?

[Terraform](https://developer.hashicorp.com/terraform) lets you describe infrastructure — networks, clusters, databases, DNS records — as declarative code. You write what should exist, Terraform compares that with what actually exists (tracked in a *state file*), shows you a plan, and applies the difference. That workflow is excellent at the level of a single configuration.

What plain Terraform doesn't give you is an opinion on how to organize *many* configurations. How do you share backend and provider settings across twenty environments? How do you express that the database must be created after the network? The common answer is copy-paste — which is exactly the trap above.

## What is Terragrunt?

[Terragrunt](https://terragrunt.gruntwork.io/) is a thin wrapper around Terraform built to answer those questions. Instead of duplicating Terraform code per environment, you keep one module and write a small `terragrunt.hcl` per *unit* — one deployable instance of that module. Terragrunt then fills in the repetitive parts:

- **Shared configuration:** a root file defines backend, provider and common inputs once; every unit includes it.
- **Functions:** built-ins resolve paths, read environment variables, parse files and decrypt secrets, so each unit's config stays a few lines long.
- **Dependencies:** units declare what they depend on, pass outputs between each other, and Terragrunt applies them in the right order across the whole graph.

Terraform stays the engine; Terragrunt is the orchestration around it.

## Three approaches compared

A fair question: doesn't Terraform already handle environments? It offers two built-in options — per-environment `.tfvars` files and workspaces — and both work, up to a point:

|                     | Manual `tfvars`                 | Workspaces                      | Terragrunt                            |
| ------------------- | ------------------------------- | ------------------------------- | ------------------------------------- |
| Dynamic inputs      | Manual per-environment files    | Workspace name + conditionals   | Inherited and computed with functions |
| Blast radius        | Separate dirs, duplicated code  | Shared code; wrong-workspace risk | Isolated units, state per folder    |
| Pipeline complexity | Many near-identical jobs        | Extra workspace-select step     | One wrapper command across units      |
| File generation     | None; copy by hand              | None                            | `generate` blocks (backend, provider) |

With manual `tfvars` you pick and pass the right file on every run — `terraform apply -var-file=prod.tfvars` — and nothing stops you from passing the wrong one. Workspaces switch the state for you, but you still manage the variable files and CLI steps yourself, and every workspace shares the same `required_providers`. With Terragrunt, each unit is one small file holding its source and inputs, and the command is the same everywhere: `terragrunt apply`.

## What we're solving here

The workshop starts from the copied-directories mess on purpose, so you can feel the problem before applying the cure. From there, each part removes one source of duplication:

This workshop follows **Terragrunt units** from duplicated **Terraform** to shared configuration, dependency orchestration, and an optional local AWS-shaped environment.

Each part builds on the previous one, and the exercises run against local state or a local emulator, so no AWS account is needed.

## What it covers

- **Part 0:** install pinned **Terraform**, **Terragrunt** and workshop tools, then enable the shared provider cache.
- **Part 1:** compare duplicated Terraform and work through includes, path, text, environment, machine and file functions. Inspect separate state files and decrypt demo secrets with `SOPS` and `age`.
- **Part 2:** connect units with dependencies and mock outputs, apply in dependency order, inspect the graph and clean up local resources.
- **Part 3:** deploy **VPC**, **EKS**, **RDS**, **S3** and **Route 53** units in `dev` and `prod` against [Floci](https://github.com/floci-io), a local AWS emulator. This optional part requires **Docker** and **Docker Compose**.
- **Extra:** compare discovered implicit stacks with explicit stacks generated from `terragrunt.stack.hcl`.

## Before you start

Run the workshop in **Google Cloud Shell** or on your own machine:

- **Cloud Shell:** open the repository root as the editor workspace, then launch `cloudshell-tutorial.md` from the tutorial or Cloud Shell button.
- **Local machine:** clone the repository and open `cloudshell-tutorial.md` in a Markdown viewer. The first step installs pinned tools with `make bootstrap`.

Either way, setup confirms `terraform`, `terragrunt` and `tenv` are available. After setup, commands using `cd "$(tgw-root)"` can run from anywhere inside the checkout.

Parts 1 and 2 use local state and `hashicorp/random`; no cloud account or Docker is required. Workshop applies are interactive: review the changes and enter `yes` to approve or `no` to cancel. Cleanup commands destroy resources automatically, without confirmation.

Continue in the [terragrunt-workshop repository](https://github.com/ricardoleal/terragrunt-workshop): start with its [README](https://github.com/ricardoleal/terragrunt-workshop/blob/main/README.md) for setup, or open the [step-by-step Cloud Shell tutorial](https://github.com/ricardoleal/terragrunt-workshop/blob/main/cloudshell-tutorial.md) directly.
