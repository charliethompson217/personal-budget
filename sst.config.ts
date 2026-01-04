/// <reference path="./.sst/platform/config.d.ts" />

export default $config({
  app(input) {
    return {
      name: 'budget',
      region: 'us-east-1',
      home: 'aws',
    };
  },
  async run() {
    const site = new sst.aws.StaticSite('Site', {
      path: '.',
      build: {
        command: 'npm run build',
        output: 'dist',
      },
      dev: {
        command: 'vite',
      },
    });

    return {
      SiteUrl: site.url,
    };
  },
});
