/**
 * Config plugin: sign APKs with every signature scheme (v1 + v2 + v3).
 *
 * With minSdk 24, Android's build tools skip the old v1 (JAR) signature by
 * default. Stock Android doesn't need it, but some phone makers' installers
 * (seen on a Vivo X300, Android 16) reject a v2-only APK with "App not
 * installed as package appears to be invalid". Adding v1 costs nothing.
 */
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// withAllApkSignatures';
const LINES = `
            enableV1Signing true ${MARKER}
            enableV2Signing true
            enableV3Signing true`;

function applyAllApkSignatures(gradle) {
  if (gradle.includes(MARKER)) return gradle;
  // The debug signing config also signs the preview APK (release build type).
  const debugSigning = /(signingConfigs\s*\{\s*debug\s*\{[^}]*?)(\n\s*\})/;
  if (!debugSigning.test(gradle)) {
    throw new Error('withAllApkSignatures: could not find signingConfigs.debug in app/build.gradle');
  }
  return gradle.replace(debugSigning, `$1${LINES}$2`);
}

const withAllApkSignatures = (config) =>
  withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      throw new Error('withAllApkSignatures: only Groovy build.gradle is supported');
    }
    cfg.modResults.contents = applyAllApkSignatures(cfg.modResults.contents);
    return cfg;
  });

module.exports = withAllApkSignatures;
module.exports.applyAllApkSignatures = applyAllApkSignatures;
