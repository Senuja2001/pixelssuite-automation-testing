import path from 'path';

describe('DEBUG — Find Clear element on convert-to-jpg page', () => {

    const filePath = path.resolve('./test/image/sample.jpg');
    const upload   = () => $('input[type="file"]');

    it('should upload a file and log ALL elements containing "Clear"', async () => {
        // Navigate directly to the page
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // Click Image Converter → To JPG (index 1, not Crop's)
        const toJpgBtns = await $$('button=To JPG');
        await toJpgBtns[1].scrollIntoView();
        await toJpgBtns[1].click();
        await upload().waitForExist({ timeout: 10000 });
        await browser.pause(2000);

        // Upload file via hidden input
        const remoteFilePath = await browser.uploadFile(filePath);
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await upload());
        await upload().setValue(remoteFilePath);

        // Wait for Upload to complete (Download button appears)
        await $('button=Download').waitForDisplayed({ timeout: 15000 });
        await browser.pause(2000);

        // ─── DUMP ALL ELEMENTS WITH "CLEAR" TEXT ─────────────────────────────
        const clearElements = await browser.execute(() => {
            const results = [];
            document.querySelectorAll('*').forEach(el => {
                // Only look at leaf-ish elements whose own text is "Clear"
                const ownText = Array.from(el.childNodes)
                    .filter(n => n.nodeType === 3)
                    .map(n => n.textContent.trim())
                    .join('');
                if (ownText.toLowerCase() === 'clear') {
                    results.push({
                        tag:      el.tagName,
                        id:       el.id,
                        cls:      el.className,
                        type:     el.type || '',
                        role:     el.getAttribute('role') || '',
                        href:     el.href || '',
                        visible:  el.offsetParent !== null,
                        rect:     el.getBoundingClientRect(),
                        html:     el.outerHTML.substring(0, 400),
                    });
                }
            });
            return results;
        });

        console.log('\n===== CLEAR ELEMENT CANDIDATES =====');
        console.log(JSON.stringify(clearElements, null, 2));
        console.log('=====================================\n');

        // There should be at least one
        expect(clearElements.length).toBeGreaterThan(0);

        await browser.pause(5000); // keep browser open so you can see it
    });

});
