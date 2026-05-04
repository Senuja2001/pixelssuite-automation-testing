import path from 'path';

describe('PixelSuite Meme Generator Test', () => {

    const filePath = path.resolve('./test/image/sample.jpg');

    const upload = () => $('input[type="file"]');
    const topText = () => $$('input.border.rounded')[0];
    const bottomText = () => $$('input.border.rounded')[1];
    const download = () => $('button=Download Meme');

    it('should load meme page', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        const link = await $('button=Meme');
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

        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload());

        await upload().setValue(remoteFilePath);
        await topText().waitForDisplayed({ timeout: 15000 });
        await expect(topText()).toBeDisplayed();

        // 3-second wait after uploading the image
        await browser.pause(3000);
    });

    it('should enter text', async () => {
        await topText().setValue('HELLO');
        await bottomText().setValue('WORLD');

        // 3-second wait to see initial text entry
        await browser.pause(3000);
    });

    it('should update preview', async () => {
        await topText().setValue('TEST');

        // 3-second wait to observe the preview update
        await browser.pause(3000);
    });

    it('should download meme', async () => {
        await download().waitForClickable({ timeout: 5000 });
        await download().click();

        // 3-second wait to allow download to trigger/observe click
        await browser.pause(3000);
    });

});