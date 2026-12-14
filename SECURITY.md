# Security policy

## Reporting a vulnerability

Please report vulnerabilities privately through [GitHub security advisories](https://github.com/sealkeeper-dev/testbench-action/security/advisories/new), not in a public issue. Include the version, what an attacker can do and the steps to reproduce it.

A report is acknowledged within 3 working days. A fix ships in a new release, and the advisory is published with credit to you unless you ask otherwise.

## Supported versions

Only the latest release gets security fixes.

## Scope

In scope is anything in this repository, including:

- the operator key in `SEALKEEPER_API_KEY`, and anything that could print or leak it
- an input that could run as a command or reach the CLI as another flag
- the CLI version the action runs, and anything that could make it run another

Reports about the SealKeeper CLI go to [its repository](https://github.com/sealkeeper-dev/cli/security/advisories/new).

This repository is a mirror of the action's source. Code changes are made in the source repository and mirrored here, so a fix reaches this repository with the next release.
