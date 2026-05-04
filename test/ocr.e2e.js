import path from 'path';

describe('PixelSuite OCR Test - Multi-Language Suite', () => {

    const filePath = path.resolve('./test/image/sample.jpg');

    const upload = () => $('input[type="file"]');
    const langDropdown = () => $('select');
    const startOCRBtn = () => $('button=Start OCR');
    const clearBtn = () => $('button=Clear');
    const resultTextArea = () => $('textarea');

    // Helper function to handle the OCR processing wait
    const waitForOCR = async () => {
        await startOCRBtn().waitForClickable();
        await startOCRBtn().click();
        await browser.waitUntil(
            async () => (await resultTextArea().getValue()).trim().length > 0,
            {
                timeout: 45000,
                timeoutMsg: 'OCR process timed out'
            }
        );
    };

    it('should load OCR page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        const link = await $('button*=Image → Text');
        await link.waitForExist();
        await link.scrollIntoView();
        await link.waitForClickable();
        await link.click();
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    it('should upload the test image', async () => {
        const remoteFilePath = await browser.uploadFile(filePath);
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload());

        await upload().setValue(remoteFilePath);
        await startOCRBtn().waitForDisplayed({ timeout: 15000 });
        await browser.pause(3000);
    });

    // TC_MORETEXTOCR_007: Separate English Test
    it('should perform OCR using English language', async () => {
        await langDropdown().selectByVisibleText('English');
        await browser.pause(3000);

        await waitForOCR();

        const text = await resultTextArea().getValue();
        console.log('English OCR Result:', text);
        await expect(text.length).toBeGreaterThan(0);
        await browser.pause(3000);
    });

    // TC_MORETEXTOCR_008: Separate Sinhala Test
    it('should perform OCR using Sinhala language', async () => {
        // Clear previous results first if necessary, or just change language
        await langDropdown().selectByVisibleText('Sinhala');
        await browser.pause(3000);

        // Re-trigger OCR for the new language
        await waitForOCR();

        const text = await resultTextArea().getValue();
        console.log('Sinhala OCR Result:', text);
        await expect(text.length).toBeGreaterThan(0);
        await browser.pause(3000);
    });

    it('should clear results and verify UI reset', async () => {
        await clearBtn().click();
        await expect(resultTextArea()).toHaveValue('');
        await browser.pause(3000);
    });

});