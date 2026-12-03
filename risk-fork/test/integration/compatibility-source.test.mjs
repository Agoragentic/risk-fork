// Provider-free compatibility proof; this does not switch or activate consumers.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { constants as fsConstants } from 'node:fs';
import { copyFile, lstat, mkdir, mkdtemp, open, readFile, readdir, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const standalone = fileURLToPath(new URL('../../../', import.meta.url));
const checkout = process.env.RISK_FORK_UPSTREAM_CHECKOUT;
const currentCheckout = process.env.RISK_FORK_CURRENT_UPSTREAM_CHECKOUT;
const historicalRevision = 'd34ed19818cc6426cc500d65e0fc7821fa4f00e0';
const currentRevision = '8001c3fa5f8ce03f57d2f7d4cb597da94a984799';
const manifestPath = 'risk-fork-hosted-mcp/integrity-manifest.json';
const historicalManifestDigest = '8d41d347f1af35ee4b25248da1b9c140aede9736e60ab5340f8b37e9add6a941';
const currentManifestDigest = 'f8bea2f6bfde67d90637a2d80d46235d9c9d77bcf58d5ac9773d54e6a60a862b';
const gatewayDigest = 'sha256:7add1f82a164693fec07b9aecb97c25a5505ac0ff516d47d8603a975126f4de8';
// Reviewed 2.64.0 migration retains the package file allowlist and optional
// peer boundary. Demo and managed-runtime implementation remain checkout-only.
const standalonePackageDigest = 'b9099b5f495b65e88d14b0b1397c5ed8a121d607f87c0732426089a00a58c1be';
const standaloneLockDigest = '75c078d1c49a43f8cf7f3ab0bc92dc9cbc7265cd67957ad2c75ea43a54e5c708';
const historicalRoots = ['risk-fork/src', 'risk-fork/e2b-template', 'risk-fork/ops/postgres'];
const currentRoots = [...historicalRoots, 'risk-fork/managed-service/src'];
const standaloneRoots = [...currentRoots, 'transaction-assurance/src'];
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

// Match the hosted manifest's documented normalization, without normalizing lone CR.
function canonical(bytes) {
  new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return Buffer.from(bytes.toString('utf8').replace(/\r\n/g, '\n'));
}

async function exactFile(root, relative) {
  const filename = path.join(root, relative);
  const handle = await open(filename, fsConstants.O_RDONLY | (fsConstants.O_NOFOLLOW ?? 0) | (fsConstants.O_NONBLOCK ?? 0));
  try {
    const before = await handle.stat({ bigint: true });
    assert.ok(before.isFile(), `non-regular source: ${relative}`);
    assert.ok(before.size > 0n && before.size <= 2n * 1024n * 1024n, `unbounded source: ${relative}`);
    // Read only the opened file and at most its bounded size plus one byte.
    // Replacing the pathname cannot redirect this read to a different inode.
    const buffer = Buffer.alloc(Number(before.size) + 1);
    let length = 0;
    while (length < buffer.length) {
      const { bytesRead } = await handle.read(buffer, length, buffer.length - length, length);
      if (bytesRead === 0) break;
      length += bytesRead;
    }
    assert.equal(BigInt(length), before.size, `source changed while reading: ${relative}`);
    const after = await handle.stat({ bigint: true });
    const currentPath = await lstat(filename, { bigint: true });
    assert.ok(currentPath.isFile() && !currentPath.isSymbolicLink(), `non-regular source: ${relative}`);
    for (const field of ['dev', 'ino', 'mode', 'nlink', 'size', 'mtimeNs', 'ctimeNs']) {
      assert.equal(after[field], before[field], `source changed while reading: ${relative}`);
      assert.equal(currentPath[field], before[field], `source path changed while reading: ${relative}`);
    }
    assert.equal(await realpath(filename), filename, `non-canonical source: ${relative}`);
    return canonical(buffer.subarray(0, length));
  } finally {
    await handle.close();
  }
}

async function pinnedManifest(root, digest) {
  const bytes = await exactFile(root, manifestPath);
  assert.equal(hash(bytes), digest, 'exact pinned source manifest required');
  return JSON.parse(bytes);
}

function assertCanonicalCheckout(root, variable) {
  assert.ok(root && path.isAbsolute(root), `Set ${variable} to the exact public source checkout`);
}

async function assertPinnedCheckout(root, expectedRevision, variable, digest) {
  assertCanonicalCheckout(root, variable);
  assert.equal(await realpath(root), root, `${variable} must be canonical`);
  assert.equal(execFileSync('git', ['-C', root, 'rev-parse', 'HEAD'], { encoding: 'utf8', timeout: 10_000 }).trim(), expectedRevision, 'exact pinned source revision required');
  return pinnedManifest(root, digest);
}

const historicalManifest = await assertPinnedCheckout(checkout, historicalRevision, 'RISK_FORK_UPSTREAM_CHECKOUT', historicalManifestDigest);
const currentManifest = await assertPinnedCheckout(currentCheckout, currentRevision, 'RISK_FORK_CURRENT_UPSTREAM_CHECKOUT', currentManifestDigest);
const historicalShared = historicalManifest.reviewed_sources.filter(({ path: name }) => (
  (name.startsWith('risk-fork/') && name !== 'risk-fork/package.json')
  || name === 'transaction-assurance/src/canonical.mjs'
));
const currentShared = currentManifest.reviewed_sources.filter(({ path: name }) => (
  (name.startsWith('risk-fork/') && name !== 'risk-fork/package.json')
  || name === 'transaction-assurance/src/canonical.mjs'
));
assert.equal(historicalShared.length, 54, 'historical closed shared-source inventory');
assert.equal(currentShared.length, 128, 'current closed shared-source inventory');
const historicalPaths = new Set(historicalShared.map(({ path: name }) => name));
const currentPaths = new Set(currentShared.map(({ path: name }) => name));
assert.ok([...historicalPaths].every((name) => currentPaths.has(name)), 'historical shared path set remains included in current source');

async function filesBelow(root, relative) {
  const filename = path.join(root, relative);
  assert.equal(await realpath(filename), filename, `non-canonical source: ${relative}`);
  const entries = await readdir(filename, { withFileTypes: true });
  const names = [];
  for (const entry of entries) {
    const name = `${relative}/${entry.name}`;
    assert.ok(!entry.isSymbolicLink(), `non-regular source: ${name}`);
    if (entry.isDirectory()) names.push(...await filesBelow(root, name));
    else {
      assert.ok(entry.isFile(), `non-regular source: ${name}`);
      names.push(name);
    }
  }
  return names.sort();
}

async function verifySharedSource(root, records, roots) {
  for (const directory of roots) {
    assert.deepEqual(await filesBelow(root, directory), records.map(({ path: name }) => name).filter((name) => name.startsWith(`${directory}/`)).sort(), `shared inventory changed: ${directory}`);
  }
  for (const record of records) {
    const bytes = await exactFile(root, record.path);
    assert.equal(bytes.length, record.bytes, `shared bytes changed: ${record.path}`);
    assert.equal(`sha256:${hash(bytes)}`, record.sha256, `shared digest changed: ${record.path}`);
  }
}

async function temporary(t) {
  const root = await mkdtemp(path.join(await realpath(os.tmpdir()), 'risk-fork-compatibility-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

async function sourceCopy(t, records = currentShared) {
  const root = await temporary(t);
  for (const record of records) {
    const target = path.join(root, record.path);
    await mkdir(path.dirname(target), { recursive: true });
    await copyFile(path.join(standalone, record.path), target);
  }
  return root;
}

function verifyDevHttpClient(pkg, lock) {
  const client = lock.packages['node_modules/undici'];
  assert.equal(Object.hasOwn(pkg.dependencies, 'undici'), false, 'Undici is not a production dependency');
  assert.equal(pkg.devDependencies.undici, client.version, 'the direct dev dependency is exactly pinned');
  assert.equal(lock.packages[''].devDependencies.undici, client.version);
  assert.equal(client.dev, true, 'production-only installs must omit Undici');
  assert.equal(client.engines.node, '>=20.18.1', 'preserve the reviewed Node 20 development floor');
}

async function verifyStandalonePackage(root) {
  const bytes = await exactFile(root, 'risk-fork/package.json');
  assert.equal(hash(bytes), standalonePackageDigest, 'standalone package change needs explicit compatibility review');
  const lockBytes = await exactFile(root, 'risk-fork/package-lock.json');
  assert.equal(hash(lockBytes), standaloneLockDigest, 'standalone lock change needs explicit compatibility review');
  const pkg = JSON.parse(bytes);
  const lock = JSON.parse(lockBytes);
  assert.deepEqual(lock.packages[''].dependencies, pkg.dependencies);
  verifyDevHttpClient(pkg, lock);
  assert.equal(pkg.dependencies.pg, '8.23.1');
  assert.equal(pkg.peerDependencies.e2b, '2.64.0');
  assert.deepEqual(pkg.peerDependenciesMeta.e2b, { optional: true });
  assert.deepEqual(lock.packages[''].peerDependencies, pkg.peerDependencies);
  assert.deepEqual(lock.packages[''].peerDependenciesMeta, pkg.peerDependenciesMeta);
  assert.equal(lock.packages['node_modules/pg'].version, '8.23.1');
  const upstreamPackage = historicalManifest.reviewed_sources.find((record) => record.path === 'risk-fork/package.json');
  assert.notEqual(`sha256:${hash(bytes)}`, upstreamPackage.sha256);
}

test('current standalone sources match the pinned owning checkout; package closure remains separately reviewed', async (t) => {
  await verifySharedSource(currentCheckout, currentShared, currentRoots);
  await verifySharedSource(standalone, currentShared, standaloneRoots);
  await verifyStandalonePackage(standalone);
  t.diagnostic('128 current shared files match, including managed-service/src; the historical 54 pathnames remain a subset. Default consumer cutover and runtime qualification remain unproven.');
});

test('historical compatibility checkout remains exact without comparing its old bytes to current source', async () => {
  await verifySharedSource(checkout, historicalShared, historicalRoots);
  assert.ok([...historicalPaths].every((name) => currentPaths.has(name)));
  const historicalGateway = await exactFile(checkout, 'mcp/risk-forkd.js');
  assert.equal(`sha256:${hash(historicalGateway)}`, gatewayDigest, 'historical gateway bytes stay pinned');
});

test('current owner revision and manifest pins reject a different checkout or rewritten manifest', async (t) => {
  await assert.rejects(
    assertPinnedCheckout(checkout, currentRevision, 'RISK_FORK_CURRENT_UPSTREAM_CHECKOUT', currentManifestDigest),
    /exact pinned source revision required/,
  );
  const root = await temporary(t);
  await mkdir(path.dirname(path.join(root, manifestPath)), { recursive: true });
  await writeFile(path.join(root, manifestPath), JSON.stringify({ ...currentManifest, reviewed_sources: [] }));
  await assert.rejects(pinnedManifest(root, currentManifestDigest), /exact pinned source manifest required/);
});

test('historical E2B schema bytes retain their original qualification identities', async () => {
  for (const [name, digest] of [
    ['e2b-qualification-evidence.v1.json', 'd7b32b5799be9e0fd9ade54b88cbfd3f6b7e7bfcba2c464150d1642583b6a77f'],
    ['e2b-qualification-evidence.v2.json', '37f018d1ad7f0226fb49da7d429a461feb25d1107eed487040d1f7280c92c332'],
  ]) {
    const bytes = await exactFile(standalone, `risk-fork/schema/${name}`);
    assert.equal(hash(bytes), digest, `historical schema changed: ${name}`);
  }
});

test('refreshing package pins cannot silently raise the dev floor or promote the HTTP test client', async () => {
  const pkg = JSON.parse(await exactFile(standalone, 'risk-fork/package.json'));
  const lock = JSON.parse(await exactFile(standalone, 'risk-fork/package-lock.json'));
  verifyDevHttpClient(pkg, lock);
  const newFloor = structuredClone(lock);
  newFloor.packages['node_modules/undici'].engines.node = '>=22.19.0';
  assert.throws(() => verifyDevHttpClient(pkg, newFloor), /development floor/);
  const promoted = { ...pkg, dependencies: { ...pkg.dependencies, undici: pkg.devDependencies.undici } };
  assert.throws(() => verifyDevHttpClient(promoted, lock), /not a production dependency/);
});

test('a lock-only dependency change requires renewed compatibility review', async (t) => {
  const root = await temporary(t);
  await mkdir(path.join(root, 'risk-fork'));
  for (const name of ['package.json', 'package-lock.json']) {
    await copyFile(path.join(standalone, 'risk-fork', name), path.join(root, 'risk-fork', name));
  }
  await verifyStandalonePackage(root);
  const target = path.join(root, 'risk-fork/package-lock.json');
  const lock = JSON.parse(await readFile(target, 'utf8'));
  lock.packages['node_modules/pg'].version = '8.16.3';
  await writeFile(target, `${JSON.stringify(lock, null, 2)}\n`);
  await assert.rejects(verifyStandalonePackage(root), /standalone lock change/);
});

test('a package file-allowlist change requires renewed compatibility review', async (t) => {
  const root = await temporary(t);
  await mkdir(path.join(root, 'risk-fork'));
  for (const name of ['package.json', 'package-lock.json']) {
    await copyFile(path.join(standalone, 'risk-fork', name), path.join(root, 'risk-fork', name));
  }
  await verifyStandalonePackage(root);
  const target = path.join(root, 'risk-fork/package.json');
  const pkg = JSON.parse(await readFile(target, 'utf8'));
  pkg.files.push('managed-service/src/');
  await writeFile(target, `${JSON.stringify(pkg, null, 2)}\n`);
  await assert.rejects(verifyStandalonePackage(root), /standalone package change/);
});

test('current shared-source proof rejects altered, missing, extra and redirected runtime files in both source roots', async (t) => {
  for (const directory of ['risk-fork/src', 'risk-fork/managed-service/src']) {
    const relative = directory === 'risk-fork/src' ? `${directory}/e2b-node-runtime.mjs` : `${directory}/worker.mjs`;
    for (const mode of ['altered', 'missing', 'extra', 'redirected-file', 'redirected-root']) {
      await t.test(`${directory}:${mode}`, async (t) => {
        if (mode === 'redirected-file' && process.platform === 'win32') {
          t.skip('Windows file symlink creation requires a privilege not assumed by this test');
          return;
        }
        const root = await sourceCopy(t);
        const target = path.join(root, relative);
        if (mode === 'altered') await writeFile(target, `${await readFile(target, 'utf8')}\n// standalone drift\n`);
        if (mode === 'missing') await rm(target);
        if (mode === 'extra') await writeFile(path.join(root, directory, 'unreviewed.mjs'), 'export const unreviewed = true;\n');
        if (mode === 'redirected-file') {
          await rm(target);
          await symlink(path.join(standalone, relative), target);
        }
        if (mode === 'redirected-root') {
          const sourceRoot = path.join(root, directory);
          await rm(sourceRoot, { recursive: true });
          await symlink(path.join(standalone, directory), sourceRoot, 'junction');
        }
        await assert.rejects(verifySharedSource(root, currentShared, standaloneRoots), /changed|non-regular|non-canonical|ENOENT/);
      });
    }
  }
});

test('rewriting the historical manifest cannot reauthorize changed source', async (t) => {
  const root = await temporary(t);
  await mkdir(path.dirname(path.join(root, manifestPath)), { recursive: true });
  await writeFile(path.join(root, manifestPath), JSON.stringify({ ...historicalManifest, reviewed_sources: [] }));
  await assert.rejects(pinnedManifest(root, historicalManifestDigest), /exact pinned source manifest required/);
});

test('source normalization retains BOM and lone CR while rejecting invalid UTF-8', () => {
  const bytes = Buffer.from('\uFEFFfirst\r\nsecond\rlast\n', 'utf8');
  assert.deepEqual(canonical(bytes), Buffer.from('\uFEFFfirst\nsecond\rlast\n', 'utf8'));
  assert.throws(() => canonical(Buffer.from([0xc3, 0x28])), /encoded data/);
});

test('current standalone CLI produces and verifies disabled packets for the real pinned gateway', async (t) => {
  const root = await temporary(t);
  const gateway = path.join(checkout, 'mcp/risk-forkd.js');
  assert.equal(`sha256:${hash(await readFile(gateway))}`, gatewayDigest, 'exact gateway bytes required');
  const binding = ['--gateway', gateway, '--gateway-sha256', gatewayDigest];
  function cli(args) {
    const result = spawnSync(process.execPath, [path.join(standalone, 'risk-fork/scripts/client-adoption.mjs'), ...args], {
      cwd: root, encoding: 'utf8', timeout: 15_000, maxBuffer: 1024 * 1024,
    });
    assert.equal(result.error, undefined);
    return result;
  }
  const output = path.join(root, 'review');
  const written = cli(['write-review', '--client', 'all', '--output', output, '--yes', ...binding]);
  assert.equal(written.status, 0, written.stderr);
  const result = JSON.parse(written.stdout);
  assert.equal(result.manifest.files.length, 5);
  assert.equal(result.manifest.gateway.gateway_entrypoint, gateway);
  assert.equal(result.manifest.controls.client_enabled, false);
  assert.equal(result.manifest.controls.provider_calls, 0);
  assert.equal(result.manifest.controls.active_client_paths_written, false);
  assert.deepEqual((await readdir(root)).sort(), ['review']);
  const verifyArgs = ['verify-review', '--manifest', path.join(output, 'manifest.json'), ...binding];
  const verified = cli(verifyArgs);
  assert.equal(verified.status, 0, verified.stderr);
  assert.equal(JSON.parse(verified.stdout).files_verified, 5);

  const wrongBinding = cli(['plan', '--client', 'all', '--gateway', gateway, '--gateway-sha256', `sha256:${'0'.repeat(64)}`]);
  assert.equal(wrongBinding.status, 64);
  assert.match(wrongBinding.stderr, /reviewed SHA-256/);
  const config = path.join(output, 'codex-risk-fork.disabled.toml');
  await writeFile(config, (await readFile(config, 'utf8')).replace('enabled = false', 'enabled = true'));
  const changed = cli(verifyArgs);
  assert.equal(changed.status, 64);
  assert.match(changed.stderr, /does not match current source/);
});
