import fs from 'fs';

describe('Debug DOM', () => {
    it('should fetch and save dom', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.pause(2000);
        // Find elements that match 'To JPG'
        const links = await $$('a').map(async (el) => {
            return { text: await el.getText(), html: await el.getHTML() };
        });
        const buttons = await $$('button').map(async (el) => {
            return { text: await el.getText(), html: await el.getHTML() };
        });
        
        fs.writeFileSync('dom_debug.json', JSON.stringify({links, buttons}, null, 2));

        const bodyHTML = await $('body').getHTML();
        fs.writeFileSync('body_debug.html', bodyHTML);
    });
});
