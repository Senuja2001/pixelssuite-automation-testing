import path from 'path';

describe('PixelSuite Convert to JPG Test', () => {

    const PAGE_URL = 'https://www.pixelssuite.com/convert-to-jpg';
    const filePath = path.resolve('./test/image/sample.jpg');

    // ── Confirmed selectors (verified via scratchpad DOM inspection) ───────────
    // Navigation: site uses <button> not <a> tags
    // Homepage "To JPG" buttons: [0] = card (text-sm), [1] = nav dropdown (normal)
    // Download button text is exactly "Download"
    const upload      = () => $('input[type="file"]');
    const downloadBtn = () => $('button=Download');
    const clearBtn    = () => $('button=Clear');

    // ── Helper: navigate directly to tool page ────────────────────────────────
    async function goToPage() {
        await browser.url(PAGE_URL);
        await upload().waitForExist({ timeout: 15000 });
    }

    // ── Helper: upload via hidden input (do NOT click "Select files") ──────────
    async function uploadImage() {
        const remoteFilePath = await browser.uploadFile(filePath);

        await upload().waitForExist({ timeout: 10000 });
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await upload());

        await upload().setValue(remoteFilePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 1 — Navigate from home → Image Converter nav dropdown → To JPG
    // ─────────────────────────────────────────────────────────────────────────
    it('should navigate from home to the Image Converter To JPG page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // Homepage has TWO "To JPG" buttons:
        //   [0] = card button (text-sm)
        //   [1] = Image Converter nav dropdown → To JPG  ← correct one
        // Use JS click to bypass sticky header interception
        const toJpgBtns = await $$('button=To JPG');
        const toJpgBtn  = toJpgBtns[1];
        await toJpgBtn.scrollIntoView();
        await browser.pause(500);
        await browser.execute((el) => el.click(), toJpgBtn);

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();
        await browser.pause(1000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 2 — Upload image and verify Download button appears
    // ─────────────────────────────────────────────────────────────────────────
    it('should upload image and show Download button', async () => {
        await uploadImage();
        await expect(downloadBtn()).toBeDisplayed();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 3 — Clear the uploaded image
    // ─────────────────────────────────────────────────────────────────────────
    it('should clear uploaded image and reset the workspace', async () => {
        await clearBtn().waitForExist({ timeout: 10000 });
        await browser.execute((el) => el.click(), await clearBtn());

        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();

        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 4 — Re-upload and trigger JPG download
    // ─────────────────────────────────────────────────────────────────────────
    it('should trigger JPG download', async () => {
        await goToPage(); // Re-navigate — clear in TEST 3 or prior state may have changed page
        await uploadImage();

        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();
        await browser.pause(1000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 5 — Page resets cleanly after re-navigation (download may navigate away)
    // ─────────────────────────────────────────────────────────────────────────
    it('should reset upload area after re-navigation', async () => {
        await goToPage(); // explicit nav — download in TEST 4 may have changed URL
        const dlExists = await downloadBtn().isExisting().catch(() => false);
        expect(dlExists).toBe(false);
        await expect(upload()).toExist();
        await browser.pause(1000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 6 — Upload zone visible on small/mobile screen
    // ─────────────────────────────────────────────────────────────────────────
    it('should display upload area on small screen (responsive)', async () => {
        await browser.setWindowSize(500, 800);
        await browser.pause(500);
        await expect(upload()).toExist();
        await browser.pause(1000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TEST 7 — Page does not crash with no file selected
    // ─────────────────────────────────────────────────────────────────────────
    it('should handle no-file state gracefully', async () => {
        await browser.setWindowSize(1280, 800);
        await browser.refresh();
        await upload().waitForExist({ timeout: 10000 });
        await expect(upload()).toExist();
        await browser.pause(1000);
    });

});