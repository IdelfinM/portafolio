---
title: Deploying on merge without handing GitHub the keys to the server
project: clinica-dental
summary: Automatic deployment for a production application whose server sits on a private network.
result: Merging a pull request deploys on its own, with a backup first and an automatic return to the previous version if anything fails. Whoever can merge cannot change what runs as administrator on the server.
tags: [CI/CD, Linux, Security, Infrastructure]
order: 27
---

## Context

The appointment platform was deployed by hand: back up, pull the code, install dependencies, build, migrate and reload.

## Problem

The server sits on a private network and GitHub cannot reach it over SSH. And even if it could, storing a key with administrator access elsewhere means that whoever manages to merge code can run anything in production.

## Diagnosis

Two things were needed: the server should fetch the work instead of receiving it, and whatever runs with privileges should not come from the same repository that is being deployed.

## Solution

- **Self-hosted runner.** A GitHub Actions runner inside the server picks up the work over outbound connections. No port is opened.
- **A single permission.** The runner runs as a user with no general privileges. The only thing it can run as administrator is the deployment script installed on the system.
- **The script is not updated on merge.** If it changes in the repository, it has to be reinstalled by hand. That way, whoever can merge cannot change what runs as administrator.
- **Checks before starting.** The script verifies that the commit is on the main branch and refuses to run if production holds unrecorded changes, so they are not lost.
- **Backup and rollback.** It backs up the database and the photos, encrypted, and also the dependencies and the build. Then it turns on maintenance mode, installs, migrates and checks that the site responds. If a step fails, it returns to the previous commit on its own using what it backed up.
- **The road is the pull request.** Tests and build run on every pull request and run again on the merged commit. A direct push to the main branch does not deploy.

## Result

Merging deploys on its own, with one or two minutes of maintenance mode. Migrations are not rolled back automatically; the earlier dump is there for that. The script has a simulation mode to try it without changing anything. The DriveBetter API is deployed with the same single-permission runner setup.
