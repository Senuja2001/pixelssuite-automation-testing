import path from 'path';

describe('PixelSuite Rotate Image Test', () => {

    const filePath = path.resolve('./test/image/sample.jpg');

    const upload = () => $('input[type="file"]');
    const slider = () => $('input[type="range"]');
    const rotateLeft = () => $('button=-90°');
    const rotateRight = () => $('button=+90°');
    const resetBtn = () => $('button=Reset');
    const flipH = () => $$('input[type="checkbox"]')[0];
    const flipV = () => $$('input[type="checkbox"]')[1];
    const downloadBtn = () => $('button=Download Rotated');
    const clearBtn = () => $('button=Clear');

    it('should load rotate page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        const link = await $('button=Rotate');
        await link.waitForExist();
        await link.scrollIntoView();
        await link.waitForClickable();
        await link.click();
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    it('should upload valid image', async () => {
        const remoteFilePath = await browser.uploadFile(filePath);

        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload());

        await upload().setValue(remoteFilePath);
        await downloadBtn().waitForDisplayed({ timeout: 15000 });
        await expect(downloadBtn()).toBeDisplayed();
        await browser.pause(3000);
    });

    it('should rotate using slider', async () => {
        await slider().waitForDisplayed();
        await slider().setValue(60);
        await browser.pause(3000);
    });

    it('should rotate -90 degrees', async () => {
        await rotateLeft().waitForClickable();
        await rotateLeft().click();
        await browser.pause(3000);
    });

    it('should rotate +90 degrees', async () => {
        await rotateRight().waitForClickable();
        await rotateRight().click();
        await browser.pause(3000);
    });

    it('should reset rotation', async () => {
        await resetBtn().waitForClickable();
        await resetBtn().click();
        await browser.pause(3000);
    });

    it('should flip horizontally', async () => {
        await flipH().waitForExist();
        await browser.execute((el) => el.click(), await flipH());
        await browser.pause(3000);
    });

    it('should flip vertically', async () => {
        await flipV().waitForExist();
        await browser.execute((el) => el.click(), await flipV());
        await browser.pause(3000);
    });

    it('should download rotated image', async () => {
        await downloadBtn().waitForClickable();
        await downloadBtn().click();
        await browser.pause(3000);
    });

    it('should clear uploaded image', async () => {
        await clearBtn().waitForClickable();
        await clearBtn().click();
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    it('should reset after refresh', async () => {
        await browser.refresh();
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

    it('should work on small screen', async () => {
        await browser.setWindowSize(500, 800);
        await expect(upload()).toExist();
        await browser.pause(3000);
    });

});