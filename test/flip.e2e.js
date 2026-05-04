import path from 'path';

describe('PixelSuite Flip Image Test', () => {

    const filePath = path.resolve('./test/image/sample.jpg');

    const upload = () => $('input[type="file"]');
    const flipH = () => $$('input[type="checkbox"]')[0];
    const flipV = () => $$('input[type="checkbox"]')[1];
    const download = () => $('button=Download PNG');
    const clear = () => $('button=Clear');

    it('should load flip page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        const link = await $('button=Flip');
        await link.waitForExist();
        await link.scrollIntoView();
        await link.waitForClickable();
        await link.click();
        await expect(upload()).toExist();

        // 3-second wait after loading the page
        await browser.pause(3000);
    });

    it('should upload image', async () => {
        const remoteFilePath = await browser.uploadFile(filePath);

        // Unhide the input before interaction to avoid BiDi/Driver visibility hangs
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload());

        await upload().setValue(remoteFilePath);
        await download().waitForDisplayed({ timeout: 15000 });
        await expect(download()).toBeDisplayed();

        // 3-second wait after uploading the image
        await browser.pause(3000);
    });

    it('should flip horizontal', async () => {
        await flipH().waitForExist();
        await browser.execute((el) => el.click(), await flipH());

        // 3-second wait to observe horizontal flip
        await browser.pause(3000);
    });

    it('should flip vertical', async () => {
        await flipV().waitForExist();
        await browser.execute((el) => el.click(), await flipV());

        // 3-second wait to observe vertical flip
        await browser.pause(3000);
    });

    it('should apply both flips', async () => {
        await browser.execute((el) => el.click(), await flipH());
        await browser.execute((el) => el.click(), await flipV());

        // 3-second wait to observe both flips applied (or reverted depending on state)
        await browser.pause(3000);
    });

    it('should clear image', async () => {
        await clear().waitForClickable();
        await clear().click();
        await expect(upload()).toExist();

        // 3-second wait to observe the cleared state
        await browser.pause(3000);
    });

});