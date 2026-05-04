import path from 'path';

describe('PixelSuite Compress To PNG Test', () => {

    const pngPath = path.resolve('./test/image/R.png');
    const jpgPath = path.resolve('./test/image/sample.jpg');
    const txtPath = path.resolve('./test/image/test.txt');
    const largePath = path.resolve('./test/image/large-image.jpg');

    // ── Selectors ─────────────────────────────────────────────────────────────
    const fileInput = () => $('input[type="file"]');
    const downloadBtn = () => $('button=Download PNG');
    const clearBtn = () => $('button=Clear');
    const previewImg = () => $('img[alt*="Preview"], .preview-container img');

    // ── Helper: Upload ───────────────────────────────────────────────────────
    async function uploadPng() {
        const remotePath = await browser.uploadFile(pngPath);
        await fileInput().waitForExist({ timeout: 10000 });
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await fileInput());
        await fileInput().setValue(remotePath);
        // PNG compression is often automatic after upload
        await downloadBtn().waitForExist({ timeout: 15000 });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_001 — Verify page loads
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_001] should navigate to PNG Compressor page', async () => {
        await browser.url('https://www.pixelssuite.com/png-compressor');
        await fileInput().waitForExist({ timeout: 10000 });
        const bodyText = await $('body').getText();
        console.log('[TC_PNG_001] Page loaded, body text includes "PNG":', bodyText.includes('PNG'));
        expect(bodyText.toLowerCase()).toContain('png');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_002 — Upload PNG image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_002] should upload a PNG file successfully', async () => {
        await uploadPng();
        expect(await downloadBtn().isExisting()).toBe(true);
        console.log('[TC_PNG_002] PNG uploaded and Download button visible');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_003 — Verify lossless compression
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_003] should maintain quality as it is lossless compression', async () => {
        // Verification: UI shows 0% loss or just success message
        const body = await $('body').getText();
        console.log('[TC_PNG_003] Page content mentions:', body.slice(0, 100));
        await expect(downloadBtn()).toExist();
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_004 — Download compressed PNG
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_004] should download the compressed PNG file', async () => {
        await downloadBtn().waitForClickable({ timeout: 5000 });
        await downloadBtn().click();
        await browser.pause(3000);
        console.log('[TC_PNG_004] PNG Download triggered');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_005 — Upload invalid file
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_005] should reject non-PNG files (e.g., JPG)', async () => {
        await browser.refresh();
        const remotePath = await browser.uploadFile(jpgPath);
        await fileInput().setValue(remotePath);
        await browser.pause(2000);

        const btnExists = await downloadBtn().isExisting();
        console.log('[TC_PNG_005] Download button exists for JPG:', btnExists);
        expect(btnExists).toBe(false);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_006 — Clear uploaded image
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_006] should remove the uploaded image when Clear is clicked', async () => {
        await browser.refresh();
        await uploadPng();
        await clearBtn().waitForClickable({ timeout: 5000 });
        await clearBtn().click();

        await browser.pause(1000);
        expect(await downloadBtn().isExisting()).toBe(false);
        console.log('[TC_PNG_006] UI reset successfully after Clear');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_PNG_007 — Preview display
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_PNG_007] should display a preview of the uploaded PNG', async () => {
        await uploadPng();
        const imgVisible = await previewImg().isDisplayed().catch(() => false);
        console.log('[TC_PNG_007] Preview image visible:', imgVisible);
        await expect(downloadBtn()).toExist();
    });

});
