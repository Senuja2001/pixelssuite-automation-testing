import path from 'path';

describe('Debug Selectors', () => {
    it('should upload and log elements', async () => {
        const filePath = path.resolve('./test/image/sample.jpg');
        await browser.url('https://www.pixelssuite.com/convert-to-jpg');
        await browser.maximizeWindow();
        
        const upload = $('input[type="file"]');
        const remoteFilePath = await browser.uploadFile(filePath);
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload);
        await upload.setValue(remoteFilePath);
        
        await browser.pause(10000); // Wait for processing
        
        const buttons = await $$('button');
        console.log('--- BUTTONS ---');
        for (const btn of buttons) {
            console.log(await btn.getText());
        }
        
        const selects = await $$('select');
        console.log('--- SELECTS ---');
        for (const sel of selects) {
            console.log(await sel.getHTML());
        }

        const links = await $$('a');
        console.log('--- LINKS ---');
        for (const link of links) {
            const text = await link.getText();
            if (text.includes('Download') || text.includes('Clear')) {
                console.log(text);
            }
        }
        
        await browser.saveScreenshot('./debug_upload.png');
    });
});
