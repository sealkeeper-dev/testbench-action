# Changelog

## 0.1.1

- Runs SealKeeper CLI 0.6.7 by default, which also runs tool tests against an MCP server and endpoint tests against an x402 service.

## 0.1.0

- Runs `sealkeeper testbench test` with the inputs `suite`, `url` and `label`, and the operator key from `SEALKEEPER_API_KEY`. The step ends with the CLI's exit code, 0 when every test passed, 1 when a test failed and 2 when the run could not complete.
- Runs SealKeeper CLI 0.6.6 by default. `version` takes another exact version and refuses a tag or a range.
