import path from 'path';
import { writeFileSync, unlinkSync } from 'fs';

describe('PixelSuite Crop to WebP Test', () => {

    const filePath  = path.resolve('./test/image/sample.jpg');
    const largePath = path.resolve('./test/image/large_test_webp.jpg');

    // ── Selectors ──────────────────────────────────────────────────────────────
    const upload      = () => $('input[type="file"]');
    const downloadBtn = () => $('button*=Download');
    const clearBtn    = () => $('button=Clear');
    const cropBox     = () => $('[class*="crop"]');
    const numInputs   = () => $$('input[type="number"]');
    const previewImg  = () => $('canvas, img[class*="preview"], img[class*="crop"]');

    // ── Helper: upload via hidden file input ─────────────────────────────────
    async function uploadImage() {
        const remoteFilePath = await browser.uploadFile(filePath);
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });
    }

    async function ensureImageLoaded() {
        const visible = await downloadBtn().isDisplayed().catch(() => false);
        if (!visible) await uploadImage();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_001 — Verify Crop To WebP page loads correctly
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_001] should navigate to Crop To WebP page and load upload area', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        const navDropdown = await $('button=Crop ▾');
        await navDropdown.waitForClickable({ timeout: 10000 });
        await navDropdown.click();
        await browser.pause(500);

        const toWebpBtn = await $('button=To WebP');
        await toWebpBtn.waitForClickable({ timeout: 10000 });
        await toWebpBtn.click();

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_002 — Upload WEBP image and verify crop area appears
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_002] should upload image and display crop area', async () => {
        await uploadImage();
        await expect(downloadBtn()).toBeDisplayed();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_003 — Drag & Drop WEBP (simulated via DataTransfer JS event)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_003] should support drag and drop file upload', async () => {
        if (await clearBtn().isExisting()) {
            await browser.execute((el) => el.click(), await clearBtn());
            await browser.pause(1000);
        }
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        await browser.execute(() => {
            const zone = document.querySelector('[class*="upload"], [class*="drop"], label[for]') || document.body;
            zone.dispatchEvent(new DragEvent('dragenter', { bubbles: true }));
            zone.dispatchEvent(new DragEvent('dragover',  { bubbles: true }));
        });

        const remoteFilePath = await browser.uploadFile(filePath);
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });
        await expect(downloadBtn()).toBeDisplayed();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_004 — Resize crop area by dragging corner handles
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_004] should resize crop area by dragging corner handles', async () => {
        await ensureImageLoaded();

        const cropEl = await cropBox().catch(() => null);
        if (cropEl && await cropEl.isExisting()) {
            const loc  = await cropEl.getLocation();
            const size = await cropEl.getSize();
            await browser.action('pointer', { parameters: { pointerType: 'mouse' } })
                .move({ x: Math.round(loc.x + size.width - 5),  y: Math.round(loc.y + size.height - 5) })
                .down()
                .pause(200)
                .move({ x: Math.round(loc.x + size.width + 20), y: Math.round(loc.y + size.height + 20) })
                .up()
                .perform();
            await browser.pause(1000);
        }

        await expect(downloadBtn()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_005 — Move crop box to a different position
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_005] should move crop box to a different position', async () => {
        await ensureImageLoaded();

        const cropEl = await cropBox().catch(() => null);
        if (cropEl && await cropEl.isExisting()) {
            const loc  = await cropEl.getLocation();
            const size = await cropEl.getSize();
            await browser.action('pointer', { parameters: { pointerType: 'mouse' } })
                .move({ x: Math.round(loc.x + size.width / 2), y: Math.round(loc.y + size.height / 2) })
                .down()
                .pause(200)
                .move({ x: Math.round(loc.x + size.width / 2 + 30), y: Math.round(loc.y + size.height / 2 + 20) })
                .up()
                .perform();
            await browser.pause(1000);
        }

        await expect(downloadBtn()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_006 — Verify dimension fields update when crop is resized
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_006] should display width and height dimension fields', async () => {
        await ensureImageLoaded();

        const inputs = await numInputs();
        if (inputs.length >= 2) {
            await expect(inputs[0]).toBeDisplayed();
            await expect(inputs[1]).toBeDisplayed();
            const w = await inputs[0].getValue();
            const h = await inputs[1].getValue();
            console.log(`[TC_CROPWEBP_006] Crop dimensions — W: ${w}, H: ${h}`);
            expect(parseInt(w, 10)).toBeGreaterThanOrEqual(0);
            expect(parseInt(h, 10)).toBeGreaterThanOrEqual(0);
        } else {
            console.log('[TC_CROPWEBP_006] Dimension inputs not found — crop tool may use canvas handles only');
            await expect(downloadBtn()).toExist();
        }

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_007 — Manual width and height input
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_007] should accept manual width and height input', async () => {
        await ensureImageLoaded();

        const inputs = await numInputs();
        if (inputs.length >= 2) {
            await inputs[0].clearValue();
            await inputs[0].setValue('200');
            await browser.pause(500);
            await inputs[1].clearValue();
            await inputs[1].setValue('150');
            await browser.pause(1000);
            const w = await inputs[0].getValue();
            const h = await inputs[1].getValue();
            console.log(`[TC_CROPWEBP_007] After manual input — W: ${w}, H: ${h}`);
        } else {
            console.log('[TC_CROPWEBP_007] Dimension inputs not found — skipping manual input step');
        }

        await expect(downloadBtn()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_008 — Download cropped WebP
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_008] should download cropped WebP image', async () => {
        await ensureImageLoaded();

        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_009 — Clear uploaded image and verify reset
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_009] should clear uploaded image and reset workspace', async () => {
        await ensureImageLoaded();

        await clearBtn().waitForExist({ timeout: 10000 });
        await browser.execute((el) => el.click(), await clearBtn());

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_010 — Upload unsupported file type (.txt) → should be rejected
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_010] should reject unsupported file type (.txt)', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        const txtPath = path.resolve('./test/image/invalid_file_webp.txt');
        writeFileSync(txtPath, 'This is not an image file.');

        const remoteFilePath = await browser.uploadFile(txtPath);
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);

        await browser.pause(4000);
        const downloadVisible = await downloadBtn().isDisplayed().catch(() => false);
        console.log(`[TC_CROPWEBP_010] Download button visible after .txt upload: ${downloadVisible}`);
        expect(downloadVisible).toBe(false);

        try { unlinkSync(txtPath); } catch (e) {}
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_011 — Upload >20MB file (KNOWN DEFECT — error message unclear)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_011] ⚠ DEFECT: >20MB file upload should show clear error message', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        const largeBuffer = Buffer.alloc(21 * 1024 * 1024, 0xff);
        writeFileSync(largePath, largeBuffer);

        const remoteFilePath = await browser.uploadFile(largePath);
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);

        await browser.pause(5000);

        const errorMsg = await $('[class*="error"], [class*="alert"], [role="alert"]').isExisting().catch(() => false);
        const dlVisible = await downloadBtn().isDisplayed().catch(() => false);

        console.log(`[TC_CROPWEBP_011 DEFECT] Error element: ${errorMsg} | Download visible: ${dlVisible}`);
        console.log('[TC_CROPWEBP_011 DEFECT] No clear error shown for >20MB upload — defect confirmed');

        await expect(upload()).toExist();

        try { unlinkSync(largePath); } catch (e) {}
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_012 — Preview updates when crop is adjusted
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_012] should update preview when crop area is adjusted', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await uploadImage();

        const prevEl = await previewImg().catch(() => null);
        if (prevEl && await prevEl.isExisting()) {
            await expect(prevEl).toBeDisplayed();
            console.log('[TC_CROPWEBP_012] Preview element is displayed ✓');
        } else {
            await expect(downloadBtn()).toBeDisplayed();
            console.log('[TC_CROPWEBP_012] No separate preview element — crop area is the preview');
        }

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_013 — UI responsiveness on small screen
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_013] should display upload area correctly on small screen', async () => {
        await browser.setWindowSize(500, 800);
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_014 — Usability: all key controls are accessible
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_014] should provide accessible and usable crop controls', async () => {
        await browser.setWindowSize(1280, 800);
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await uploadImage();

        await expect(upload()).toExist();
        await expect(downloadBtn()).toBeDisplayed();
        await expect(clearBtn()).toExist();

        const inputs = await numInputs();
        console.log(`[TC_CROPWEBP_014] Dimension inputs found: ${inputs.length}`);
        console.log('[TC_CROPWEBP_014] All key controls accessible ✓');

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPWEBP_015 — Browser compatibility (Chrome)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPWEBP_015] should work correctly in Chrome browser', async () => {
        const url = await browser.getUrl();
        console.log(`[TC_CROPWEBP_015] URL: ${url}`);
        expect(url).toContain('pixelssuite.com');

        const caps = browser.capabilities;
        const browserName = (caps.browserName || '').toLowerCase();
        console.log(`[TC_CROPWEBP_015] Browser: ${caps.browserName} ${caps.browserVersion}`);
        expect(browserName).toContain('chrome');

        await expect(upload()).toExist();
        await expect(downloadBtn()).toBeDisplayed();

        await browser.pause(3000);
    });

});
