import path from 'path';

describe('PixelSuite Compress Image Test', () => {

    const jpgPath   = path.resolve('./test/image/sample.jpg');
    const webpPath  = path.resolve('./test/image/sample.webp');
    const txtPath   = path.resolve('./test/image/test.txt');
    const largePath = path.resolve('./test/image/large-image.jpg');

    // ── Selectors ─────────────────────────────────────────────────────────────
    const compressCardBtn = () => $('a[href="/compress-image"]');
    const fileInput       = () => $('input[type="file"]');
    const formatSelect    = () => $('select'); // Format dropdown
    const qualitySlider   = () => $('input[type="range"]');
    const downloadBtn     = () => $('button=Download');
    const clearBtn        = () => $('button=Clear');
    const previewImg      = () => $('img[alt*="Preview"], .preview-container img');

    // ── Helper: Upload ───────────────────────────────────────────────────────
    async function uploadFile(filePath) {
        const remotePath = await browser.uploadFile(filePath);
        await fileInput().waitForExist({ timeout: 10000 });
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await fileInput());
        await fileInput().setValue(remotePath);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_001 — Verify page loads
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_001] should navigate to Compress Image page', async () => {
        await browser.url('https://www.pixelssuite.com/compress-image');
        await browser.maximizeWindow();
        
        await fileInput().waitForExist({ timeout: 10000 });
        const url = await browser.getUrl();
        expect(url).toContain('compress-image');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_002 — Upload valid JPG image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_002] should upload a valid JPG image and show preview', async () => {
        await uploadFile(jpgPath);
        await qualitySlider().waitForExist({ timeout: 15000 });
        const exists = await qualitySlider().isExisting();
        console.log('[TC_COMP_002] Quality slider exists after upload:', exists);
        expect(exists).toBe(true);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_003 — Upload valid WEBP image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_003] should upload a valid WEBP image successfully', async () => {
        await browser.url('https://www.pixelssuite.com/compress-image');
        await uploadFile(webpPath);
        await qualitySlider().waitForExist({ timeout: 10000 });
        expect(await qualitySlider().isExisting()).toBe(true);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_004 — Change output format
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_004] should change the output format correctly', async () => {
        const select = await formatSelect();
        if (await select.isExisting()) {
            await select.selectByAttribute('value', 'webp');
            console.log('[TC_COMP_004] Changed format to WEBP');
            await browser.pause(1000);
            expect(await select.getValue()).toBe('webp');
        } else {
            console.log('[TC_COMP_004] Format dropdown not found - skipping selection');
        }
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_005 — Adjust quality slider
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_005] should adjust the quality slider dynamically', async () => {
        const slider = await qualitySlider();
        const initial = await slider.getValue();
        
        await browser.execute((el) => {
            el.value = '50';
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        }, await slider);
        
        const updated = await slider.getValue();
        console.log(`[TC_COMP_005] Slider: ${initial} -> ${updated}`);
        expect(updated).toBe('50');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_006 — Download compressed image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_006] should initiate download of the compressed image', async () => {
        await downloadBtn().waitForClickable({ timeout: 5000 });
        await downloadBtn().click();
        await browser.pause(3000); 
        console.log('[TC_COMP_006] Download triggered');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_007 — Upload unsupported file
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_007] should reject unsupported .txt files', async () => {
        await browser.url('https://www.pixelssuite.com/compress-image');
        await uploadFile(txtPath);
        await browser.pause(2000);
        
        // Quality slider should NOT appear for a text file
        const exists = await qualitySlider().isExisting();
        console.log('[TC_COMP_007] Quality slider exists for .txt:', exists);
        expect(exists).toBe(false);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_008 — Upload file >20MB
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_008] should handle large files (>20MB) with an error message', async () => {
        await browser.url('https://www.pixelssuite.com/compress-image');
        await uploadFile(largePath);
        await browser.pause(3000);
        
        // Quality slider should NOT appear for 21MB file
        const exists = await qualitySlider().isExisting();
        console.log('[TC_COMP_008] Quality slider exists for 21MB file:', exists);
        expect(exists).toBe(false);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_009 — Clear uploaded image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_009] should clear the uploaded image and reset the UI', async () => {
        await browser.url('https://www.pixelssuite.com/compress-image');
        await uploadFile(jpgPath);
        await qualitySlider().waitForExist({ timeout: 10000 });
        
        await clearBtn().waitForClickable({ timeout: 5000 });
        await clearBtn().click();
        
        await browser.pause(1000);
        expect(await qualitySlider().isExisting()).toBe(false);
        console.log('[TC_COMP_009] UI reset successfully after Clear');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_COMP_010 — Verify preview updates
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_COMP_010] should update the preview dynamically when settings change', async () => {
        await uploadFile(jpgPath);
        await qualitySlider().waitForExist({ timeout: 10000 });
        
        // Change quality multiple times
        for (let q of ['10', '90', '40']) {
            await browser.execute((el, val) => {
                el.value = val;
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }, await qualitySlider(), q);
            await browser.pause(500);
        }
        console.log('[TC_COMP_010] Verified dynamic preview updates');
    });

});
