import { remote } from 'webdriverio';

(async () => {
    const browser = await remote({
        capabilities: { browserName: 'chrome', 'goog:chromeOptions': { args: ['--headless', '--disable-gpu'] } }
    });

    const urls = [
        'https://www.pixelssuite.com/gif-compressor',
        'https://www.pixelssuite.com/png-compressor',
        'https://www.pixelssuite.com/image-to-webp',
        'https://www.pixelssuite.com/image-to-jpg',
        'https://www.pixelssuite.com/image-to-png',
        'https://www.pixelssuite.com/image-cropper'
    ];

    for (const url of urls) {
        console.log(`\n--- Inspecting: ${url} ---`);
        await browser.url(url);
        await browser.pause(2000);

        const buttons = await browser.$$('button');
        console.log(`Found ${buttons.length} buttons:`);
        for (const btn of buttons) {
            const text = await btn.getText();
            const id = await btn.getAttribute('id');
            const cls = await btn.getAttribute('class');
            if (text.trim()) {
                console.log(`  - Text: "${text.trim()}", ID: "${id}", Class: "${cls}"`);
            }
        }

        const inputs = await browser.$$('input');
        console.log(`Found ${inputs.length} inputs:`);
        for (const input of inputs) {
            const type = await input.getAttribute('type');
            const placeholder = await input.getAttribute('placeholder');
            const cls = await input.getAttribute('class');
            console.log(`  - Type: "${type}", Placeholder: "${placeholder}", Class: "${cls}"`);
        }
    }

    await browser.deleteSession();
})();
