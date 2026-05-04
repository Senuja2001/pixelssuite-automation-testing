import fs from 'node:fs';

describe('Debug', () => {
    it('fetch', async () => {
        await browser.url('https://www.pixelssuite.com');
        const cards = await $$('h5');
        const data = [];
        for (const card of cards) {
            const title = await card.getText();
            const parent = await card.$('..').$('..');
            const html = await parent.getHTML();
            data.push({ title, html });
        }
        fs.writeFileSync('cards.json', JSON.stringify(data, null, 2));
    });
});
