import { remote } from 'webdriverio';
import path from 'node:path';
import fs from 'node:fs';

(async () => {
    const browser = await remote({
        capabilities: {
            browserName: 'chrome',
            'goog:chromeOptions': { args: ['--headless'] }
        }
    });

    try {
        await browser.url('https://www.pixelssuite.com/convert-to-jpg');
        const remoteFilePath = await browser.uploadFile(path.resolve('./test/image/sample.jpg'));
        
        const upload = await browser.$('input[type="file"]');
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, upload);
        
        await upload.setValue(remoteFilePath);
        await browser.pause(5000);
        
        const html = await browser.$('body').getHTML();
        fs.writeFileSync('debug_upload.html', html);
    } catch (e) {
        console.error(e);
    } finally {
        await browser.deleteSession();
    }
})();
