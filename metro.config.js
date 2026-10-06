const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

config.resolver.platforms = [
  ...new Set([...(config.resolver.platforms || []), "web", "ios", "android"]),
];
config.resolver.assetExts.push("wasm");
config.watchFolders = [projectRoot];

module.exports = withNativeWind(config, { input: "./global.css" });
