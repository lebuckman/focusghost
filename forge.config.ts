import type { ForgeConfig } from '@electron-forge/shared-types';
import { MakerSquirrel } from '@electron-forge/maker-squirrel';
import { MakerZIP } from '@electron-forge/maker-zip';
import { VitePlugin } from '@electron-forge/plugin-vite';
import { FusesPlugin } from '@electron-forge/plugin-fuses';
import { FuseV1Options, FuseVersion } from '@electron/fuses';

// Vite bundles everything except the modules marked external in
// vite.main.config.ts, so the app still needs node_modules. Packager leaves the
// dev dependencies out of it. The second part skips .bin and tool caches.
const shouldPackage = (file: string) =>
  file.startsWith('/.vite') ||
  (file.startsWith('/node_modules') && !file.startsWith('/node_modules/.'));

const config: ForgeConfig = {
  packagerConfig: {
    // No extension: macOS uses icon.icns and Windows uses icon.ico.
    icon: './assets/icon/icon',
    // get-windows runs a helper program on macOS and loads a .node file on
    // Windows. Both need to be real files, outside the archive.
    asar: { unpack: '**/node_modules/get-windows/**' },
    ignore: (file) => file !== '' && !shouldPackage(file),
    // An ad-hoc signature, because there's no Apple certificate. Without this
    // step the signature is broken, and macOS can refuse to open the app.
    osxSign: {
      identity: '-',
      identityValidation: false,
      continueOnError: false,
      optionsForFile: () => ({ hardenedRuntime: false, timestamp: 'none' }),
    },
  },
  rebuildConfig: {},
  makers: [
    new MakerSquirrel({
      setupIcon: './assets/icon/icon.ico',
      // The icon in Windows' installed apps list. It has to be a public link.
      iconUrl:
        'https://raw.githubusercontent.com/lebuckman/focusghost/main/assets/icon/icon.ico',
    }),
    new MakerZIP({}, ['darwin']),
  ],
  plugins: [
    new VitePlugin({
      // `build` can specify multiple entry builds, which can be Main process, Preload scripts, Worker process, etc.
      // If you are familiar with Vite configuration, it will look really familiar.
      build: [
        {
          // `entry` is just an alias for `build.lib.entry` in the corresponding file of `config`.
          entry: 'src/main.ts',
          config: 'vite.main.config.ts',
          target: 'main',
        },
        {
          entry: 'src/preload.ts',
          config: 'vite.preload.config.ts',
          target: 'preload',
        },
      ],
      renderer: [
        {
          name: 'main_window',
          config: 'vite.renderer.config.ts',
        },
      ],
    }),
    // Fuses are used to enable/disable various Electron functionality
    // at package time, before code signing the application
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      // Off, because the app keeps nothing in the browser storage it protects. When
      // on, macOS asks for the "focusghost Safe Storage" keychain item.
      [FuseV1Options.EnableCookieEncryption]: false,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
