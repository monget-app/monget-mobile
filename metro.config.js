const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const projectRoot = __dirname;
const config = getDefaultConfig(projectRoot);

config.resolver.platforms = [
  ...new Set([...(config.resolver.platforms || []), "web", "ios", "android"]),
];
config.resolver.assetExts.push("wasm");
config.watchFolders = [projectRoot];

// Support Web OPFS / SharedArrayBuffer for expo-sqlite on Web
config.server = config.server || {};
const originalMiddleware = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const current = originalMiddleware ? originalMiddleware(middleware, server) : middleware;
  return (req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    return current(req, res, next);
  };
};

module.exports = withNativeWind(config, { input: "./global.css" });
