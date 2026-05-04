import path from 'node:path';

describe('Resize Tool Automation', () => {
    it('should navigate to Resize tool and resize an image', async () => {
        // 1. Navigate to homepage
        await browser.url('https://www.pixelssuite.com');
        await browser.pause(2000); // Wait for dynamic cards to load

        // 2. Find and click Resize toolcard
        // The research showed a button "Resize" (index 4 in some runs, or just by text)
        const resizeBtn = await $('button=Resize');
        await resizeBtn.click();
        
        await expect(browser).toHaveUrl(expect.stringContaining('resize-image'));

        // 3. Handle File Upload
        const filePath = path.join(process.cwd(), 'test', 'image', 'sample.jpg');
        const remoteFilePath = await browser.uploadFile(filePath);

        // Files inputs are hidden, find and unhide
        const fileInput = await $('input[type="file"]');
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, fileInput);
        
        await fileInput.setValue(remoteFilePath);

        // 4. Wait for upload processing
        const downloadBtn = await $('button*=Download PNG');
        await downloadBtn.waitForExist({ timeout: 15000 });

        // 5. Configure Width and Height
        // Index 1 = Width, Index 2 = Height (based on research [INPUT_1], [INPUT_2])
        const inputs = await $$('input[type="number"]');
        const widthInput = inputs[0]; // First number input is width
        const heightInput = inputs[1]; // Second number input is height

        await widthInput.setValue('800');
        await browser.pause(500); // Allow for aspect ratio adjustment if enabled
        
        // 6. Verify processed state and download trigger
        await expect(downloadBtn).toBeDisplayed();
        
        // Final screenshot for validation
        await browser.saveScreenshot('./test/resize_image_completed.png');
    });
});
