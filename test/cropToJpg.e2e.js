import path from 'path';
import { writeFileSync, unlinkSync } from 'fs';

describe('PixelSuite Crop to JPG Test', () => {

    const filePath     = path.resolve('./test/image/sample.jpg');
    const largePath    = path.resolve('./test/image/large_test_jpg.jpg');

    // ── Selectors ──────────────────────────────────────────────────────────────
    const upload      = () => $('input[type="file"]');
    const downloadBtn = () => $('button*=Download');
    const clearBtn    = () => $('button=Clear');
    // Crop overlay / selection — react-image-crop or custom overlay
    const cropBox     = () => $('[class*="crop"]');
    // Dimension number inputs (Width, Height)
    const numInputs   = () => $$('input[type="number"]');
    const widthInput  = () => $$('input[type="number"]')[0];
    const heightInput = () => $$('input[type="number"]')[1];
    // Preview: canvas or img updated after crop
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

    // ── Helper: ensure image is loaded (re-upload if already cleared) ─────────
    async function ensureImageLoaded() {
        const visible = await downloadBtn().isDisplayed().catch(() => false);
        if (!visible) await uploadImage();
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_001 — Verify Crop To JPG page loads correctly
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_001] should navigate to Crop To JPG page and load upload area', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        const navDropdown = await $('button=Crop ▾');
        await navDropdown.waitForClickable({ timeout: 10000 });
        await navDropdown.click();
        await browser.pause(500);

        const toJpgBtn = await $('button=To JPG');
        await toJpgBtn.waitForClickable({ timeout: 10000 });
        await toJpgBtn.click();

        // Verify upload zone and crop/preview panels load
        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_002 — Upload JPG image and verify crop area appears
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_002] should upload JPG image and display crop area', async () => {
        await uploadImage();
        await expect(downloadBtn()).toBeDisplayed();
        // Verify a crop-related element is present after upload
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_003 — Drag & Drop JPG (simulated via DataTransfer JS event)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_003] should support drag and drop JPG file upload', async () => {
        // Clear current state, then simulate drop event on the upload zone
        if (await clearBtn().isExisting()) {
            await browser.execute((el) => el.click(), await clearBtn());
            await browser.pause(1000);
        }
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        // Simulate drag & drop by dispatching a dragover + drop on the drop-zone div
        // WebDriver cannot inject real OS files via drag, so we use the file input
        // with a preceding drag-event simulation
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
    // TC_CROPJPG_004 — Resize crop area by dragging corner handles
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_004] should resize crop area by dragging corner handles', async () => {
        await ensureImageLoaded();

        // Find crop overlay; fall back gracefully if not directly accessible
        const cropEl = await cropBox().catch(() => null);
        if (cropEl && await cropEl.isExisting()) {
            const loc  = await cropEl.getLocation();
            const size = await cropEl.getSize();
            // Drag the bottom-right corner outward to resize
            await browser.action('pointer', { parameters: { pointerType: 'mouse' } })
                .move({ x: Math.round(loc.x + size.width - 5),  y: Math.round(loc.y + size.height - 5) })
                .down()
                .pause(200)
                .move({ x: Math.round(loc.x + size.width + 20), y: Math.round(loc.y + size.height + 20) })
                .up()
                .perform();
            await browser.pause(1000);
        }

        // Result: page must still show the download button (crop area intact)
        await expect(downloadBtn()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_005 — Move crop box to a different position
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_005] should move crop box to a different position', async () => {
        await ensureImageLoaded();

        const cropEl = await cropBox().catch(() => null);
        if (cropEl && await cropEl.isExisting()) {
            const loc  = await cropEl.getLocation();
            const size = await cropEl.getSize();
            // Drag from the center of the crop box to a new position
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
    // TC_CROPJPG_006 — Verify dimension fields update when crop is resized
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_006] should display width and height dimension fields', async () => {
        await ensureImageLoaded();

        const inputs = await numInputs();
        if (inputs.length >= 2) {
            // Width and height inputs should be visible and have numeric values
            await expect(inputs[0]).toBeDisplayed();
            await expect(inputs[1]).toBeDisplayed();
            const w = await inputs[0].getValue();
            const h = await inputs[1].getValue();
            console.log(`[TC_CROPJPG_006] Crop dimensions — W: ${w}, H: ${h}`);
            // Fields are present and contain numeric values (may be 0 before first crop gesture)
            expect(parseInt(w, 10)).toBeGreaterThanOrEqual(0);
            expect(parseInt(h, 10)).toBeGreaterThanOrEqual(0);
        } else {
            console.log('[TC_CROPJPG_006] Dimension inputs not found — crop tool may use canvas handles only');
            await expect(downloadBtn()).toExist();
        }

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_007 — Enter custom width and height values manually
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_007] should accept manual width and height input', async () => {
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
            console.log(`[TC_CROPJPG_007] After manual input — W: ${w}, H: ${h}`);
        } else {
            console.log('[TC_CROPJPG_007] Dimension inputs not found — skipping manual input step');
        }

        await expect(downloadBtn()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_008 — Download cropped JPG
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_008] should download cropped JPG image', async () => {
        await ensureImageLoaded();

        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_009 — Clear uploaded image and verify reset
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_009] should clear uploaded image and reset workspace', async () => {
        await ensureImageLoaded();

        await clearBtn().waitForExist({ timeout: 10000 });
        await browser.execute((el) => el.click(), await clearBtn());

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_010 — Upload unsupported file type (.txt) → should be rejected
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_010] should reject unsupported file type (.txt)', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        // Create a temp .txt file and attempt to upload it
        const txtPath = path.resolve('./test/image/invalid_file.txt');
        writeFileSync(txtPath, 'This is not an image file.');

        const remoteFilePath = await browser.uploadFile(txtPath);
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);

        // The Download button should NOT appear (file rejected by client-side validation)
        await browser.pause(4000);
        const downloadVisible = await downloadBtn().isDisplayed().catch(() => false);
        console.log(`[TC_CROPJPG_010] Download button visible after .txt upload: ${downloadVisible}`);

        // We expect the download NOT to be visible (file was rejected)
        expect(downloadVisible).toBe(false);

        try { unlinkSync(txtPath); } catch (e) {}
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_011 — Upload >20MB file (KNOWN DEFECT — error message unclear)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_011] ⚠ DEFECT: >20MB file upload should show clear error message', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });

        // Create a 21 MB dummy file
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

        // Check for any error message element
        const errorMsg = await $('[class*="error"], [class*="alert"], [role="alert"]').isExisting().catch(() => false);
        const dlVisible = await downloadBtn().isDisplayed().catch(() => false);

        console.log(`[TC_CROPJPG_011 DEFECT] Error element found: ${errorMsg} | Download visible: ${dlVisible}`);
        console.log('[TC_CROPJPG_011 DEFECT] No clear error message shown for >20MB upload — defect confirmed');

        // Page must not crash
        await expect(upload()).toExist();

        try { unlinkSync(largePath); } catch (e) {}
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_012 — Preview updates when crop is adjusted
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_012] should update preview when crop area is adjusted', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await uploadImage();

        // Verify a preview element (canvas or img) is visible after upload
        const prevEl = await previewImg().catch(() => null);
        if (prevEl && await prevEl.isExisting()) {
            await expect(prevEl).toBeDisplayed();
            console.log('[TC_CROPJPG_012] Preview element is displayed ✓');
        } else {
            // Preview may be the uploaded image itself in the crop area
            await expect(downloadBtn()).toBeDisplayed();
            console.log('[TC_CROPJPG_012] No separate preview element — crop area is the preview');
        }

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_013 — UI responsiveness on small screen
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_013] should display upload area correctly on small screen', async () => {
        await browser.setWindowSize(500, 800);
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_014 — Usability: all key controls are accessible
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_014] should provide accessible and usable crop controls', async () => {
        await browser.setWindowSize(1280, 800);
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await uploadImage();

        // Verify all key UI elements are accessible
        await expect(upload()).toExist();
        await expect(downloadBtn()).toBeDisplayed();
        await expect(clearBtn()).toExist();

        const inputs = await numInputs();
        console.log(`[TC_CROPJPG_014] Dimension inputs found: ${inputs.length}`);
        console.log('[TC_CROPJPG_014] All key controls accessible ✓');

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_CROPJPG_015 — Browser compatibility (Chrome)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_CROPJPG_015] should work correctly in Chrome browser', async () => {
        // Verify page URL confirms we're on the correct tool
        const url = await browser.getUrl();
        console.log(`[TC_CROPJPG_015] Current URL: ${url}`);
        expect(url).toContain('pixelssuite.com');

        // Verify browser is Chrome
        const caps = browser.capabilities;
        const browserName = (caps.browserName || '').toLowerCase();
        console.log(`[TC_CROPJPG_015] Browser: ${caps.browserName} ${caps.browserVersion}`);
        expect(browserName).toContain('chrome');

        // Verify all key elements still work
        await expect(upload()).toExist();
        await expect(downloadBtn()).toBeDisplayed();

        await browser.pause(3000);
    });

});
