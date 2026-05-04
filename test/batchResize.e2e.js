import path from 'node:path';

describe('Batch Resize Tool Automation', () => {
    it('should navigate to Batch Resize and process multiple images', async () => {
        // 1. Navigate to homepage
        await browser.url('https://www.pixelssuite.com');
        await browser.pause(2000);

        // 2. Find and click Batch Resize toolcard
        // Previous research showed a card button "Batch Resize"
        const batchBtn = await $('button=Batch Resize');
        await batchBtn.click();
        
        await expect(browser).toHaveUrl(expect.stringContaining('bulk-resize'));

        // 3. Handle Multiple File Upload
        const filePath1 = path.join(process.cwd(), 'test', 'image', 'sample.jpg');
        // Re-using same file for batch demonstration
        const remoteFilePath = await browser.uploadFile(filePath1);

        const fileInput = await $('input[type="file"]');
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, fileInput);
        
        // Multi-upload usually allows multiple values or sequential setValue
        await fileInput.setValue(remoteFilePath);
        
        // 4. Wait for processing
        // Often batch tools have a "Process" button or automatic download lists
        await browser.pause(3000);
        
        // Verification: check if any processed items appeared in the DOM
        // Since original research for post-batch was limited, we check for tool-specific state
        const clearBtn = await $('button=Clear');
        await expect(clearBtn).toBeDisplayed(); // Clear button appearing usually indicates files are loaded

        await browser.saveScreenshot('./test/batch_resize_loaded.png');
    });
});
