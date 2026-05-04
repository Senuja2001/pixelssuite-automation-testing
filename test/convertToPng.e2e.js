import path from 'path';

describe('PixelSuite Convert to PNG Test', () => {

    const filePath = path.resolve('./test/image/sample.jpg');

    // ── Selectors ──────────────────────────────────────────────────────────────
    const upload      = () => $('input[type="file"]');
    const downloadBtn = () => $('button=Download');
    const clearBtn    = () => $('button=Clear');

    // ── Helper: upload file directly via hidden input (no "Select Files" click) ──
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

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 1 — Navigate home → "Image Converter" nav dropdown → To PNG
    //
    //  WHY nav dropdown?
    //  The homepage has 3 "To PNG" buttons (Crop, Compress, Image Converter).
    //  Index-based selection is unreliable. Using the "Image Converter" nav
    //  dropdown guarantees we reach the correct Image Converter → To PNG page.
    // ─────────────────────────────────────────────────────────────────────────
    it('should navigate from home to the Image Converter To PNG page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // Step 1: Click the "Image Converter ▾" nav dropdown button
        const navDropdown = await $('button=Image Converter ▾');
        await navDropdown.waitForClickable({ timeout: 10000 });
        await navDropdown.click();
        await browser.pause(500);

        // Step 2: Click "To PNG" from the dropdown (dropdown items are <button> tags)
        const toPngBtn = await $('button=To PNG');
        await toPngBtn.waitForClickable({ timeout: 10000 });
        await toPngBtn.click();

        // Confirm we landed on the correct converter page
        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 2 — Upload image and verify Download button appears
    // ─────────────────────────────────────────────────────────────────────────
    it('should upload image and show Download button', async () => {
        await uploadImage();
        await expect(downloadBtn()).toBeDisplayed();
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 3 — Clear the uploaded image (BEFORE download to keep state stable)
    // ─────────────────────────────────────────────────────────────────────────
    it('should clear uploaded image and reset the workspace', async () => {
        await clearBtn().waitForExist({ timeout: 10000 });
        await browser.execute((el) => el.click(), await clearBtn());

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 4 — Re-upload and trigger PNG download
    // ─────────────────────────────────────────────────────────────────────────
    it('should trigger PNG download', async () => {
        await uploadImage();

        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 5 (Edge Case) — Page resets cleanly on refresh
    // ─────────────────────────────────────────────────────────────────────────
    it('should reset upload area after page refresh', async () => {
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 6 (Edge Case) — Upload zone visible on small/mobile screen
    // ─────────────────────────────────────────────────────────────────────────
    it('should display upload area on small screen (responsive)', async () => {
        await browser.setWindowSize(500, 800);
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 7 (Edge Case) — Page does not crash with no file selected
    // ─────────────────────────────────────────────────────────────────────────
    it('should handle no-file state gracefully', async () => {
        await browser.setWindowSize(1280, 800);
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(3000);
    });

});
