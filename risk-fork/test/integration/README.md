# Separately supplied upstream integrations

With `RISK_FORK_UPSTREAM_CHECKOUT` set to the canonical absolute checkout of
historical compatibility commit `d34ed19818cc6426cc500d65e0fc7821fa4f00e0`
and `RISK_FORK_CURRENT_UPSTREAM_CHECKOUT` set to the canonical absolute
checkout of current owner commit `246565a2ebfc5fd95cdf6856fa6b44b78d213c08`,
run from the repository root:

```sh
node --test risk-fork/test/integration/compatibility-source.test.mjs
```

This mandatory consumer-CI check keeps two source lanes distinct. The historical
d34 checkout retains its exact 54-path manifest, gateway, package/lock, schema,
and demo/hosted behavior assertions. Those historical bytes are validated only
against that historical checkout. The current standalone source is instead
compared with the exact current-owner manifest: 127 shared records, including
the complete `risk-fork/managed-service/src` inventory. All 54 historical path
names must remain in the current set, but old d34 digests are never applied to
changed current bytes. The current-source proof rejects a wrong owner revision,
rewritten manifest, changed/missing/extra/redirected files in both source roots,
and inventory changes. It uses the hosted builder's UTF-8 CRLF-to-LF
normalization, preserving lone CR and BOM bytes. MCP/Transaction Assurance
sources outside the selected shared export are not asserted as a complete hosted
closure.

The standalone package metadata and PostgreSQL runtime dependency intentionally
differ from that old consumer (`pg` 8.23.1 versus 8.16.3). The check pins the
reviewed standalone package and lockfile bytes, binds declared/resolved `pg`, and
explicitly reports that divergence. A lock-only change also requires review. It
does not permit arbitrary package changes or qualify a consumer cutover. A
future package/source change must reconcile these pins through review and
validate the owning hosted build before claiming full compatibility.

The same check runs the current standalone client-adoption CLI against the
actual separately supplied gateway's independently pinned bytes. It writes and
verifies all five disabled review files in a disposable directory, rejects a
wrong gateway hash and a tampered Codex packet, and never starts the gateway or
writes an active client configuration. The standalone gateway default remains
absent; this is evidence for the explicit-gateway review workflow, not an
installation, host isolation or activation proof.

The standalone core test suite excludes demo and hosted code. To run the demo-only security assertion, set `RISK_FORK_UPSTREAM_CHECKOUT` to an absolute checkout of public upstream commit `d34ed19818cc6426cc500d65e0fc7821fa4f00e0` and run `npm run test:integration:demo`. The test verifies the exact security-module SHA-256 before import; It also checks the checkout commit and requires the imported core source and demo module to match HEAD.

To run the hosted-consumer regression, provide the absolute `RISK_FORK_HOSTED_BUNDLE` artifact from the same commit and run `npm run test:integration:hosted`. The test verifies the exact artifact SHA-256 before import. Hosted source and bundles are not included in this candidate. These explicit commands fail if their inputs are unavailable; neither test is counted as a standalone core test. No provider call is needed.

The demo and hosted regressions below exercise historical pinned upstream code;
they do not by themselves validate the current standalone implementation. The
shared-source and real-gateway review check above supplies the bounded additional
proof. The repository URLs in package metadata target `Agoragentic/risk-fork`.
Source availability does not establish an npm package release or replace the
exact upstream consumer bindings above.

The earlier fixture followed the already merged E2B 2.64.0 owning-source migration
in Integrations PR #571. Its existing generator reproduced artifact
`sha256:076fc71e98e9357f535e3adb261c68a41811256c8564c67209f88a2bd71226ae`
without `--refresh-reviewed-sources`; all hosted artifact/tamper tests passed.
The manifest digest is
`644386e95878db45b03ff9e010b3f284ed350c9c647673f32b4fcea855a1835e`.
The extra shared file is the new v3 evidence schema. Historical v1/v2 schemas
retain their exact bytes and profile-specific interpretation. Changed, missing,
extra and redirected runtime inputs and rewritten manifests still fail. No
owning manifest or bundle was regenerated with new source pins for this change,
and the hosted consumer continues to use Integrations rather than standalone.

The prior fixture advanced to the bounded cleanup worker merged in
Integrations PR #610 at `c0d0718a82c725ea5d258ee4f0945267851c7e83`, including
the cancellation and exact-source pin changes from #608.
Its unchanged owning generator reproduces runtime artifact
`sha256:468d81dad9bae9a4f810a8acbe5a9c578040cc1b9b02d33de9ebb64ac82dbb4e`
without refreshing source pins; the manifest digest is
`8d41d347f1af35ee4b25248da1b9c140aede9736e60ab5340f8b37e9add6a941`.
All 54 shared files, package/lock exceptions and negative tamper checks remain
required. The independently pinned gateway and demo security bytes are unchanged.
That reconciliation did not import hosted packaging, redirect its consumer,
migrate the live CLI or authorize provider use.

The current fixture pins Integrations PR #611 at
`d34ed19818cc6426cc500d65e0fc7821fa4f00e0`. Five checkout-only CLI/qualification
files are mirrored byte-for-byte, with the same LF launcher checkout policy.
The runtime artifact, manifest, 54-file runtime inventory, gateway/demo digests
and standalone package exceptions above are unchanged. The new CLI's one-use v2
intent and restricted SDK recovery remain source-only; its provider-free tests
do not establish live E2B qualification, consumer cutover or operational authority.

## Opt-in standalone source-acquisition qualification

The separate `standalone-source-acquisition` CI job exercises the owning hosted
builder from merged Integrations PR #618 at exact commit
`246565a2ebfc5fd95cdf6856fa6b44b78d213c08`. It does not replace the pinned
`upstream-consumers` lane above. Two sibling checkouts keep dependencies, build
outputs and the receipt outside the clean standalone source tree. The builder
receives the exact event commit (`GITHUB_SHA`, the merge candidate for PRs), not
a moving branch name. No dependencies are installed in that source checkout.

For an equivalent local run, supply a clean absolute standalone checkout and
its full 40-character HEAD, and a separate checkout of that exact builder:

```sh
npm --prefix /absolute/integrations/risk-fork-hosted-mcp ci --ignore-scripts --no-audit --no-fund
cd /absolute/integrations/risk-fork-hosted-mcp
node scripts/build.mjs --standalone-checkout /absolute/risk-fork --standalone-commit FULL_40_CHARACTER_HEAD
npm run verify:source
```

The acquisition itself uses local Git objects, not fetch or package installation.
CI setup still downloads public source and locked dependencies; it is not a
network-isolated runner. The job checks the receipt's exact commit/tree, 126
acquired and 20 retained manifest records, excluded standalone package metadata,
hosted package/lock digests, exact regenerated artifact/manifest digests, and all false
authority/adoption claims. It verifies clean source state, reruns the ordinary
build and independent source verifier, and exercises the owning acquisition
denial tests and four critical-guard mutations. It also reads standalone
package/lock bytes from the exact Git commit and compares all 20 resolved core
runtime package identities and required/optional dependency edges against the
hosted lock. The current manifest contains 127 shared source records. Missing,
changed, or nested substitutions fail closed; the owning hosted
dependency-closure tests exercise six such negative cases.

This remains a mixed-source compatibility build: both compared runtime graphs
now use `pg@8.23.1`, but standalone metadata is still excluded from resolution,
and MCP/Transaction Assurance sources remain in integrations. The default
builder remains unchanged. Historical `d34ed198` gateway/demo/hosted behavior
fixtures and package guards remain separate from the current-owner source proof.
The receipt is local build evidence, not remote provenance,
a release signature, provider qualification or permission to deploy. No provider
credentials, allocation, publication, live interception or cutover is enabled.
