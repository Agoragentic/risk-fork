import { verifyPinnedReleaseArtifactSet } from './release-artifacts.mjs';

const args = process.argv.slice(2);
if (args.length !== 3) {
  throw new Error('Usage: verify-release-pins.mjs ABSOLUTE_ARTIFACT_DIR SOURCE_COMMIT BUILD_MANIFEST_SHA256');
}
const [artifactDirectory, sourceCommit, buildManifestSha256] = args;
const receipt = await verifyPinnedReleaseArtifactSet({ artifactDirectory, sourceCommit, buildManifestSha256 });
process.stdout.write(JSON.stringify(receipt) + '\n');
