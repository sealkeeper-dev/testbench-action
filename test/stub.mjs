// Copyright 2026 The SealKeeper Authors. Licensed under the Apache License, Version 2.0.
// A stub agent and a stub run API on one loopback port, for this action's
// own CI. Nothing here is how SealKeeper judges a test.
//
//   POST /a2a                          an A2A agent. It answers pong to the
//                                      text ping and unknown to anything else.
//   POST /v1/testbench/runs            starts a run of one skill test, whose
//                                      input is ping, or pang for the suite
//                                      named failing.
//   POST /v1/testbench/runs/:id/answers
//                                      passes an answer of pong and fails any
//                                      other, and ends the run.
//
// A run request without the bearer STUB_KEY is refused. Each run request
// adds one JSON line to the file STUB_LOG, with its path, suite, label and
// whether the bearer matched, never the bearer itself.
//
//   STUB_KEY=<key> STUB_LOG=<file> node test/stub.mjs <port>

import { appendFileSync } from 'node:fs';
import { createServer } from 'node:http';

const port = Number(process.argv[2]);
const key = process.env.STUB_KEY ?? '';
const log = process.env.STUB_LOG ?? '';
if (!Number.isInteger(port) || key === '' || log === '') {
  console.error(
    'usage: STUB_KEY=<key> STUB_LOG=<file> node test/stub.mjs <port>',
  );
  process.exit(2);
}

const BODY_MAX_BYTES = 64 * 1024;

function readJson(req) {
  return new Promise((resolve) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size <= BODY_MAX_BYTES) chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        resolve(
          size > BODY_MAX_BYTES
            ? null
            : JSON.parse(Buffer.concat(chunks).toString('utf8')),
        );
      } catch {
        resolve(null);
      }
    });
  });
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

// The suite of each run, by run id.
const runs = new Map();

const server = createServer(async (req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname;
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  const body = await readJson(req);
  if (body === null) return send(res, 400, { error: 'body' });

  if (path === '/a2a') {
    const text = body.params?.message?.parts?.[0]?.text;
    return send(res, 200, {
      jsonrpc: '2.0',
      id: body.id ?? null,
      result: {
        kind: 'message',
        messageId: 'stub-answer',
        role: 'agent',
        parts: [{ kind: 'text', text: text === 'ping' ? 'pong' : 'unknown' }],
      },
    });
  }

  const authorized = req.headers.authorization === `Bearer ${key}`;
  appendFileSync(
    log,
    `${JSON.stringify({
      path,
      suite: body.suite ?? null,
      label: body.label ?? null,
      authorized,
    })}\n`,
  );
  if (!authorized) return send(res, 401, { error: 'unauthorized' });

  if (path === '/v1/testbench/runs') {
    const runId = `run-${runs.size + 1}`;
    runs.set(runId, body.suite);
    return send(res, 201, {
      runId,
      tests: [
        {
          id: 1,
          name: 'answers pong to ping',
          skillId: 'echo',
          input: {
            kind: 'text',
            value: body.suite === 'failing' ? 'pang' : 'ping',
          },
        },
      ],
    });
  }

  const answers = /^\/v1\/testbench\/runs\/([^/]+)\/answers$/.exec(path);
  if (answers && runs.has(answers[1])) {
    const passed = body.answers?.[0]?.answer === 'pong';
    return send(res, 200, {
      verdicts: [
        {
          testId: 1,
          verdict: passed ? 'pass' : 'fail',
          detail: passed ? null : 'the answer is not pong',
        },
      ],
      run: {
        id: answers[1],
        status: 'done',
        tests: 1,
        passed: passed ? 1 : 0,
        failed: passed ? 0 : 1,
        skipped: 0,
      },
    });
  }
  return send(res, 404, { error: 'not_found' });
});

server.listen(port, '127.0.0.1', () => {
  console.log(`stub listening on 127.0.0.1:${port}`);
});
