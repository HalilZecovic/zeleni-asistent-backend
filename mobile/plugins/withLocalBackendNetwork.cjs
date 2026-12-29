const fs = require('node:fs/promises');
const path = require('node:path');
const {
  withAndroidManifest,
  withDangerousMod
} = require('@expo/config-plugins');

module.exports = function withLocalBackendNetwork(config, { host }) {
  if (!host || !/^[\d.]+$/.test(host)) {
    throw new Error('The local backend host must be an IPv4 address.');
  }

  config = withAndroidManifest(config, (config) => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('Android manifest has no application element.');
    }
    application.$['android:networkSecurityConfig'] = '@xml/network_security_config';
    application.$['android:usesCleartextTraffic'] = 'true';
    return config;
  });

  return withDangerousMod(config, [
    'android',
    async (config) => {
      const xmlDirectory = path.join(
        config.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'res',
        'xml'
      );
      await fs.mkdir(xmlDirectory, { recursive: true });
      await fs.writeFile(
        path.join(xmlDirectory, 'network_security_config.xml'),
        `<?xml version="1.0" encoding="utf-8"?>\n<network-security-config>\n  <domain-config cleartextTrafficPermitted="true">\n    <domain includeSubdomains="false">${host}</domain>\n  </domain-config>\n</network-security-config>\n`
      );
      return config;
    }
  ]);
};
