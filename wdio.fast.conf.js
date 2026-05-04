import { config as baseConfig } from './wdio.conf.js';

export const config = {
    ...baseConfig,
    // Run only product e2e specs and skip debug utilities for full-system defect pass.
    specs: ['./test/**/*.e2e.js'],
    exclude: [
        './test/debug*.e2e.js',
        './test/specs/debug*.e2e.js'
    ],
    logLevel: 'error',
    // Shorter waits reduce long polling loops when selectors are broken.
    waitforTimeout: 15000,
    connectionRetryTimeout: 180000,
    connectionRetryCount: 1,
    bail: 0,
    maxInstances: 1,
    mochaOpts: {
        ...baseConfig.mochaOpts,
        timeout: 180000
    }
};
