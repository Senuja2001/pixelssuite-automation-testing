import path from 'node:path';

describe('Image Enlarger Tool Automation', () => {
    it('should navigate to Image Enlarger and upscale an image', async () => {
        // 1. Navigate directly to Image Enlarger tool
        await browser.url('https://www.pixelssuite.com/image-enlarger');
        await browser.maximizeWindow();
        await browser.pause(1000);
        
        const url = await browser.getUrl();
        expect(url).toContain('image-enlarger');

        // 3. Handle File Upload
        const filePath = path.join(process.cwd(), 'test', 'image', 'sample.jpg');
        const remoteFilePath = await browser.uploadFile(filePath);

        const fileInput = await $('input[type="file"]');
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, fileInput);
        
        await fileInput.setValue(remoteFilePath);

        // 4. Wait for processing state first
        const downloadBtn = await $('button*=Download');
        await downloadBtn.waitForExist({ timeout: 15000 });

        // 5. Set Scale Multiplier
        // Index 0 = Multiplier (the first number input on this page)
        const scaleInput = await $('input[type="number"]');
        await scaleInput.waitForExist({ timeout: 5000 });
        
        await scaleInput.setValue('4'); // Enlarge 4x
        await browser.pause(1000);
        
        await expect(downloadBtn).toBeDisplayed();
        
        await browser.saveScreenshot('./test/image_enlarger_ready.png');
    });
});
