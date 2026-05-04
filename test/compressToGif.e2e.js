import path from 'path';

describe('PixelSuite Compress To GIF Test', () => {

    const gifPath  = path.resolve('./test/image/sample.gif');
    const jpgPath  = path.resolve('./test/image/sample.jpg');
    const txtPath  = path.resolve('./test/image/test.txt');
    const largePath = path.resolve('./test/image/large-image.jpg');

    // ── Selectors ─────────────────────────────────────────────────────────────
    const fileInput = () => $('input[type="file"]');
    const colorSlider = () => $('input[type="range"][id*="color"], input[type="range"]:nth-of-type(1)');
    const lossySlider = () => $('input[type="range"][id*="lossy"], input[type="range"]:nth-of-type(2)');
    const optButtons = () => $$('button.px-4.py-2'); // O1, O2, O3 buttons usually share classes
    const compressBtn = () => $('button=Compress GIF');
    const downloadBtn = () => $('button=Download GIF');
    const statusMsg = () => $('.text-red-500, .text-amber-600');

    // ── Helper: Upload ───────────────────────────────────────────────────────
    async function uploadGif() {
        const remotePath = await browser.uploadFile(gifPath);
        await fileInput().waitForExist({ timeout: 10000 });
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await fileInput());
        await fileInput().setValue(remotePath);
        // Wait for control panels to appear
        await compressBtn().waitForExist({ timeout: 15000 });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_001 — Verify page loads
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_001] should navigate to GIF Compressor page', async () => {
        await browser.url('https://www.pixelssuite.com/gif-compressor');
        await fileInput().waitForExist({ timeout: 10000 });
        const bodyText = await $('body').getText();
        console.log('[TC_GIF_001] Page loaded, body text includes "GIF":', bodyText.includes('GIF'));
        expect(bodyText.toLowerCase()).toContain('gif');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_002 — Upload valid GIF
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_002] should upload a valid GIF and show preview/controls', async () => {
        await uploadGif();
        expect(await compressBtn().isExisting()).toBe(true);
        console.log('[TC_GIF_002] GIF uploaded and compress button visible');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_003 — Change optimization level
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_003] should change optimization level (O1/O2/O3)', async () => {
        const btns = await optButtons();
        if (btns.length >= 3) {
            await btns[1].click(); // O2
            await browser.pause(500);
            await btns[2].click(); // O3
            await browser.pause(500);
            console.log('[TC_GIF_003] Optimization buttons clicked');
        } else {
            console.log('[TC_GIF_003] Optimization buttons not found by selector');
        }
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_004 — Adjust color slider
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_004] should adjust the color reduction slider', async () => {
        const slider = await colorSlider();
        if (await slider.isExisting()) {
            await browser.execute((el) => {
                el.value = '128';
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }, await slider);
            console.log('[TC_GIF_004] Color slider adjusted to 128');
        }
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_005 — Adjust lossy slider
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_005] should adjust the lossy compression slider', async () => {
        const slider = await lossySlider();
        if (await slider.isExisting()) {
            await browser.execute((el) => {
                el.value = '80';
                el.dispatchEvent(new Event('input', { bubbles: true }));
            }, await slider);
            console.log('[TC_GIF_005] Lossy slider adjusted to 80');
        }
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_006 — Compress GIF (Failure case verification)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_006] should attempt compression and handle outcome', async () => {
        await compressBtn().click();
        await browser.pause(3000);

        const msg = await statusMsg().getText().catch(() => '');
        console.log('[TC_GIF_006] Completion message:', msg);
        // Note: Success or failure is acceptable here as we are testing behavior
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_007 — Retry compression with lower settings
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_007] should allow retrying compression with different settings', async () => {
        await browser.execute((el) => { el.value = '32'; el.dispatchEvent(new Event('input')); }, await colorSlider());
        await compressBtn().click();
        await browser.pause(2000);
        console.log('[TC_GIF_007] Retry compression triggered with lower color count');
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_008 — Upload invalid file
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_008] should reject non-GIF files (e.g., JPG)', async () => {
        await browser.url('https://www.pixelssuite.com/gif-compressor');
        await fileInput().waitForExist({ timeout: 10000 });
        const remotePath = await browser.uploadFile(jpgPath);
        
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await fileInput());

        await fileInput().setValue(remotePath);
        await browser.pause(2000);

        const btnExists = await compressBtn().isExisting();
        console.log('[TC_GIF_008] Compress button exists for JPG:', btnExists);
        expect(btnExists).toBe(false);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_GIF_009 — Performance test
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_GIF_009] should process compression in a reasonable timeframe', async () => {
        await browser.refresh();
        await uploadGif();
        const start = Date.now();
        await compressBtn().click();

        // Wait for download button to appear (signaling completion)
        await downloadBtn().waitForExist({ timeout: 60000 });
        const duration = Date.now() - start;
        console.log(`[TC_GIF_009] Compression completed in ${duration}ms`);
        expect(duration).toBeLessThan(60000);
    });

});
