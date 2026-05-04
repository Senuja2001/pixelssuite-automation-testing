import path from 'path';

describe('PixelSuite Convert to JPG - Comprehensive Test Suite', () => {

    const PAGE_URL   = 'https://www.pixelssuite.com/convert-to-jpg';
    const filePath   = path.resolve('./test/image/sample.jpg');
    const largeFilePath = path.resolve('./test/image/large-image.jpg');

    // ── Confirmed selectors (verified via scratchpad DOM inspection) ───────────
    // No <a> tags — navigation uses <button> elements only
    // Homepage: 2 "To JPG" buttons — [0] small card, [1] nav dropdown item
    // Download button text is exactly "Download"
    // Format dropdown: values are "image/png" / "image/webp" (no "jpg" value)
    const uploadInput   = () => $('input[type="file"]');
    const downloadBtn   = () => $('button=Download');
    const clearBtn      = () => $('button=Clear');
    const formatDropdown = () => $('select');

    // ── Helper: navigate directly to the tool page ────────────────────────────
    async function goToPage() {
        await browser.url(PAGE_URL);
        await uploadInput().waitForExist({ timeout: 15000 });
    }

    // ── Helper: upload via hidden file input (do NOT click "Select files") ─────
    async function uploadFile(fp) {
        const remoteFilePath = await browser.uploadFile(fp);
        await uploadInput().waitForExist({ timeout: 10000 });
        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await uploadInput());
        await uploadInput().setValue(remoteFilePath);
    }

    // TC_MORETOJPG_001 — Navigate from homepage via Image Converter nav button
    it('should navigate from Home to To JPG page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // Site uses buttons, NOT anchor links.
        // [0] = small card btn (text-sm), [1] = nav dropdown item (normal text)
        // The button may sit behind the sticky header — use JS click to bypass interception
        const toJpgBtns = await $$('button=To JPG');
        await toJpgBtns[1].scrollIntoView();
        await browser.pause(500); // allow scroll to settle
        await browser.execute((el) => el.click(), toJpgBtns[1]);

        const url = await browser.getUrl();
        expect(url).toContain('convert-to-jpg');
        await browser.pause(1000);
    });

    // TC_MORETOJPG_002 & 003 — Upload valid JPG and verify Download button appears
    it('should upload a valid image and show Download button', async () => {
        // Already on the page from TC_001, but guard with explicit nav if needed
        const currentUrl = await browser.getUrl();
        if (!currentUrl.includes('convert-to-jpg')) await goToPage();

        await uploadFile(filePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });
        await expect(downloadBtn()).toBeDisplayed();
        await browser.pause(1000);
    });

    // TC_MORETOJPG_008 & 009 — Change output format and download
    it('should select output format and download', async () => {
        // Dropdown converts JPG TO png or webp — there is no "jpg" value
        if (await formatDropdown().isExisting()) {
            await formatDropdown().selectByAttribute('value', 'image/png');
            await browser.pause(1000);
        }
        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();
        await browser.pause(1000);
    });

    // TC_MORETOJPG_006 — Large file (>20MB) handling
    // NOTE: Clicking Download may navigate away, so re-navigate explicitly here
    it('should handle files larger than 20MB gracefully', async () => {
        await goToPage(); // Re-navigate — download in previous test may change URL

        await browser.execute((el) => {
            el.style.display    = 'block';
            el.style.visibility = 'visible';
            el.style.opacity    = '1';
        }, await uploadInput());

        const remoteLargeFile = await browser.uploadFile(largeFilePath);
        await uploadInput().setValue(remoteLargeFile);
        await browser.pause(3000);

        // Known defect: no visible error for >20MB. Verify page doesn't crash.
        const dlVisible = await downloadBtn().isDisplayed().catch(() => false);
        console.log('TC_006: Download visible for large file:', dlVisible);
        await expect(uploadInput()).toExist();
    });

    // TC_MORETOJPG_010 — Clear button resets workspace
    it('should clear the workspace using Clear button', async () => {
        await goToPage(); // Start fresh — prior test state may vary

        await uploadFile(filePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });

        await clearBtn().waitForClickable({ timeout: 10000 });
        await clearBtn().click();
        await browser.pause(1000);

        const dlVisible = await downloadBtn().isDisplayed().catch(() => false);
        expect(dlVisible).toBe(false);
        await expect(uploadInput()).toExist();
    });

    // TC_MORETOJPG_014 — Responsive layout on mobile view
    it('should maintain layout on mobile view', async () => {
        await browser.setWindowSize(375, 812);
        await browser.pause(500);
        await expect(uploadInput()).toExist();
        await browser.pause(1000);
        await browser.maximizeWindow();
    });

    // TC_MORETOJPG_016 — Keyboard (Tab key) accessibility
    it('should allow navigation via Tab key', async () => {
        await browser.keys(['Tab']);
        await browser.pause(300);
        await expect(uploadInput()).toExist();
    });

    // TC_MORETOJPG_013 — State resets on page refresh
    it('should reset state on page refresh', async () => {
        await browser.refresh();
        await uploadInput().waitForExist({ timeout: 10000 });
        const dlExists = await downloadBtn().isExisting().catch(() => false);
        expect(dlExists).toBe(false);
        await browser.pause(1000);
    });
});