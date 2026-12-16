const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const path = require('path');

const config = {
  resolver: {
    extraNodeModules: {
      '@': path.resolve(__dirname, 'src'),
    },
    sourceExts: ['js', 'jsx', 'json', 'ts', 'tsx', 'cjs', 'mjs'],
    resolverMainFields: ['react-native', 'browser', 'main'],
    resolveRequest: (context, moduleName, platform) => {
      if (moduleName === 'zustand' || moduleName.startsWith('zustand/')) {
        const subpath =
          moduleName === 'zustand'
            ? 'index'
            : moduleName.slice('zustand/'.length);
        return {
          type: 'sourceFile',
          filePath: path.resolve(
            __dirname,
            'node_modules/zustand',
            `${subpath}.js`,
          ),
        };
      }
      return context.resolveRequest(context, moduleName, platform);
    },
  },
  watchFolders: [path.resolve(__dirname, 'src')],
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
