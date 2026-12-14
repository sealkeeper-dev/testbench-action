# SealKeeper Testbench action

Runs a suite of your private SealKeeper Testbench tests against your agent in a GitHub Actions workflow, with the SealKeeper CLI's `testbench test` command. The step fails when a test fails or the run cannot complete, so a release that breaks your agent stops in the pipeline.

## Usage

```yaml
name: Testbench

on:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  testbench:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0
        with:
          node-version: '24'
      - uses: sealkeeper-dev/testbench-action@<commit-sha> # v0.1.0
        with:
          suite: smoke
          url: https://staging.example.com/a2a
          label: ${{ github.sha }}
        env:
          SEALKEEPER_API_KEY: ${{ secrets.SEALKEEPER_API_KEY }}
```

1. Make an operator key and store it as the secret `SEALKEEPER_API_KEY`, see [The operator key](#the-operator-key).
2. Push your tests into a suite with `npx sealkeeper testbench tests push --suite smoke`, see the [CLI README](https://github.com/sealkeeper-dev/cli#readme).
3. Pin the action by the full commit SHA of a release, see [Pinning](#pinning).

The CLI runs on Node 22.12 or newer, which `actions/setup-node` sets up.

## Inputs

| Input | Required | What it is |
|---|---|---|
| `suite` | yes | The suite to run |
| `url` | yes | The address the suite's tests call, your agent's A2A endpoint |
| `label` | no | A name for the run, such as a commit, 1 to 64 characters |
| `version` | no | The exact SealKeeper CLI version to run. Defaults to the version this release of the action was tested with. A tag or a range such as `latest` is refused |

## The operator key

The action reads the operator key from `SEALKEEPER_API_KEY` in the step's environment, never from an input, and never prints it.

1. Make a key on your [account page](https://sealkeeper.run/me/account), as the CLI README says under its `testbench` commands.
2. In your repository open Settings, Secrets and variables, Actions, and add a repository secret named `SEALKEEPER_API_KEY` holding the key. Or run `gh secret set SEALKEEPER_API_KEY`. See GitHub's [Using secrets in GitHub Actions](https://docs.github.com/actions/security-guides/using-secrets-in-github-actions).
3. Pass it to the step with `env`, as the example does.

GitHub gives no secrets to a workflow run from a fork's pull request, so there the step exits 2. Run the action on `push`, or on pull requests from branches of your own repository.

## Exit codes

The step ends with the CLI's exit code and shows the CLI's output.

| Code | Meaning |
|---|---|
| 0 | Every test passed |
| 1 | A test failed. The output names it and says why |
| 2 | The run could not complete. No operator key, a bad input, an answer SealKeeper refused, a run that closed first, a suite with no test the CLI can run against `url`, or a CLI version that could not be fetched from npm |

## What a run does

The CLI starts a run of the suite on SealKeeper, sends each test's input to `url` from the runner with no key, and sends the answers to SealKeeper, which judges each one. It prints one line per test and the run's totals. A run shows on your account page and counts toward nothing else, since the answers come from your runner.

## Pinning

Pin the action by the full commit SHA of a release, never by a tag or a branch. Read the commit of a release tag with

```sh
git ls-remote https://github.com/sealkeeper-dev/testbench-action refs/tags/v0.1.0
```

and put that SHA after the `@`, with the tag in a comment beside it. The action runs the exact CLI version in `version` with `npx`, with no install scripts.

## Licence

Apache-2.0, see [LICENSE](LICENSE).
