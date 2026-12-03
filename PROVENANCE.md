# Standalone export provenance

Source repository: `Agoragentic/agoragentic-integrations`.

Initial source revision: `7063285e253f92ba18f71470878cef5653a82743`, selected from PR #556 stacked on PR #553 before their upstream merges. PRs #553–#556 have since merged in the original repository; the initial export itself was not evidence of those merges. PRs #554 and #555 covered observer/managed components outside that initial core tranche.

Subsequent public source import: `46df11085c9144540940b2ea0df096dbf0c2986c` from the same upstream repository. Previously absent managed-service, hackathon demo, discovery, dynamic-example, observer and related test files were copied from that exact revision; existing standalone files were retained. The integration deployment configuration, hosted MCP package, production gateway and private wiring were not imported. The standalone demo generator separately records its build commit and this upstream import revision. Its manifest and sidecars provide integrity and consistency, not independent authentication: consumers must obtain the expected commit or digest from a trusted channel. An actual standalone release candidate requires its own clean exact-commit build and verification.

The initial path-filtered history has 160 commits and filtered head `e21cbc2f362a37456cb7d344bf9845294692a000`. Filtering changes commit IDs and parent links; original commit signatures cannot validate the transformed commits. No replacement release tags or signature claims were created. Original source identifiers remain in the private export mapping; the exact upstream commit above is the external lineage anchor. The original repository and its history were not rewritten.

The initial tranche included core source, schemas, migrations, template source, clients, public PostgreSQL templates, assets, credential-free tests/SDK qualification, three local examples, selected public runbooks/package metadata/notices, and the shared canonicalization module. The later import adds public managed runtime source, the demo, dynamic examples, and observer process lab source. Hosted-MCP packaging, private wiring, raw evidence, deployment settings, generated dependencies and database/environment files remain outside the imported tranche. Inclusion of managed runtime source does not mean it is deployed or qualified.

Standalone adaptations update package metadata, move sibling consumer assertions into explicit exact-input integration commands, and supply byte-identical public MIT fixtures for the remaining test-only sibling imports. At initial export, `risk-fork/src/` matched the selected upstream source. Subsequent standalone changes include client-adoption review-write recovery in `risk-fork/scripts/client-adoption.mjs`; the matching integrations change is tracked in [PR #557](https://github.com/Agoragentic/agoragentic-integrations/pull/557) and does not constitute consumer cutover. Revision `7063285` is the initial lineage anchor, not a claim that the current package is byte-identical to it. The inherited default MCP gateway is absent, so callers must supply their own reviewed absolute gateway path and hash. Root documentation and provider-free CI are added separately from the filtered history.

Every exported historical blob and commit object was scanned locally with official Gitleaks 8.30.1, whose downloaded archive matched GitHub's SHA-256 `551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb`. The initial history scan covered 824 blobs and 160 commit objects (20,968,663 bytes). It returned 15 findings, retained for review: five instances of alphabetic synthetic token fixtures in historical schema tests and ten matches on `keyStart` index-comparison code in two scanner modules. These are reviewed test/code matches, not evidence of valid credentials. A scanner and source review cannot guarantee that no unknown issue exists. Private redacted reports and object inventories remain outside this repository.

The subsequent staged public-source import was also scanned with Gitleaks 8.30.1. It returned 13 generic-key matches: 11 literal idempotency keys in test requests and two intentionally credential-shaped values in a security-scanner fixture. An independent review classified these as synthetic test inputs; the matched files are byte-identical to the pinned public upstream blobs. These findings remain disclosed rather than described as a zero-finding scan. Scanning does not establish that no other secret exists.

The existing integrations mirror remains unchanged. The hosted builder's repository-relative source hashes, copied assets, ARD discovery pointers and MCP consumers must continue to resolve there until exact-commit or package/digest lineage is qualified. No deployment, package release or live provider action is part of this export.

## E2B 2.64.0 compatibility-source alignment

The original E2B migration adopted the shared public runtime and historical v2
verification exports already reviewed in Integrations PR #571 and merged at
`74e186539222c3e6ee84590e067c8784fcbddd94`. Initial export and import revisions
above remain historical lineage anchors. Existing exact-byte consumer tests now
qualify 54 shared files against that immutable owning source and its existing
hosted integrity manifest/bundle. Historical v1/v2 schema bytes are retained.
This follows the existing integrations consumer; it does not switch any hosted
consumer to this standalone repository, publish a package or qualify a runtime.

## Prior typed SDK-error boundary follow-up

The prior shared private SDK process and its source-only verification fixtures
followed Integrations PR #607, merged at
`cb8ddc13abffba4dc688be89a174e4c6874179af`. At that point compatibility tests pinned
that revision's existing hosted manifest and artifact and retained the 54-file shared
inventory. The standalone package and PostgreSQL dependency differences remain
explicitly pinned exceptions; earlier export/import/migration revisions above
remain historical lineage. Worker-scoped typed absence errors do not establish
provider cleanup, live CLI migration, consumer cutover or production readiness.

## Prior bounded cleanup worker alignment

Shared SDK process, cancellation/source-pin support and cleanup-only
verification fixtures follow Integrations PRs #608 and #610, with exact merged
source `c0d0718a82c725ea5d258ee4f0945267851c7e83`. Consumer tests bind that
revision's existing hosted manifest/artifact and the same 54 shared files. The
exclusive private temporary-file remediation is included. Historical anchors and
the standalone package/PostgreSQL exceptions above remain unchanged. The private
primitive does not itself prove persisted intent, live CLI migration, provider
qualification or consumer cutover. Hosted packaging is still separately supplied.

## Live CLI composition alignment

Current checkout-only CLI/qualification source follows Integrations PR #611,
merged at `d34ed19818cc6426cc500d65e0fc7821fa4f00e0`. Five shared files are
byte-identical, and the Linux launcher retains the same LF checkout policy. The
closed v2 claim binds exact worker/Node/runtime/SDK/profile before key access;
one cleanup-only recovery may start only after primary exit is observed.
The compatibility tests now pin this commit with the unchanged hosted artifact,
manifest, 54-file runtime inventory, gateway/demo digests and explicit standalone
package exceptions. Historical source anchors remain intact. No hosted packaging,
private evidence, credentials or dependencies were imported. This mirrors a
source-only CLI; it does not demonstrate provider qualification, consumer cutover,
deployment, release, spend or activation.

## Historical opt-in acquisition and PostgreSQL graph alignment

At that historical checkpoint, the opt-in standalone acquisition lane pinned
merged Integrations PR #613 at
`2f0f2f05d96202b1f987f7613271b366a9e20df3`. It retains PR #612's exact clean
Git-checkout acquisition boundary and compares all 20 runtime dependency records
and their edges against this standalone commit's package/lock bytes. Both graphs
use `pg@8.23.1`; the PostgreSQL divergence described in the historical consumer
sections above is not a property of this newer lane. The original `d34ed198`
compatibility lane and its explicit historical exceptions remain unchanged.

The owning builder regenerates runtime
`sha256:c3945c9bb6f2b8680852dfc25794b0a27a45879cb0890f3fd0e00801dc8f6ff8`
and v2 manifest
`sha256:5bc83873ff5995bc75aeb2caeb1e33beeceded8f40a14afe0f76931043ca996e`.
Its receipt binds 53 acquired standalone inputs and 20 retained integration
inputs. Standalone package metadata remains excluded from dependency resolution;
comparison does not mean adoption of its lockfile or a signed release claim.
The default source route and compatibility mirror remained in place. No hosted
package, private wiring, provider authority or operational evidence is imported,
and no publication, deployment, source-default cutover or activation is enabled.

## Current-owner source reconciliation and opt-in acquisition

The current-owner source proof pins merged Integrations PR #618 at
`246565a2ebfc5fd95cdf6856fa6b44b78d213c08` and its existing manifest digest
`sha256:89f64e64a5180a2a33049e8a0c34f4899e735b3fafa839c14a44fea51d1c99e5`.
Its 127 shared source records include the managed-service source tree; all 54
historical d34 pathnames remain a subset. Current standalone bytes are checked
against this current manifest only. The historical d34 manifest, gateway,
package/lock, schema and demo/hosted behavior pins remain separate historical
compatibility assertions; old d34 hashes are not applied to changed current
source bytes.

The opt-in builder acquisition now pins merged Integrations PR #618 at that
same exact revision. Its receipt binds 126 acquired standalone inputs and 20
retained integration inputs, and the 20-record runtime dependency closure still
matches the hosted graph. The exact generated runtime, manifest, hosted package
and lock digests are respectively
`sha256:facc3fde29c9e59914e4393b67620af2f9fc8a74abb8aca1a706021a47244bae`,
`sha256:89f64e64a5180a2a33049e8a0c34f4899e735b3fafa839c14a44fea51d1c99e5`,
`sha256:7fd98eafcf20ccbb592c2d393937ab78dae35b0b68abf198858d599c2bc02cde`,
and
`sha256:d9c55529e4fc9d224eb02ec25a664d41c42386435985235d6cd8f1bfaa3c2ab3`.
Standalone package metadata remains excluded from dependency resolution, and
the receipt does not authenticate remote provenance. Historical d34
gateway/demo/hosted behavior fixtures and package guards remain separate; the
current-source proof uses the current-owner manifest. No default-source cutover,
publication, deployment, provider authority, or activation is enabled.
