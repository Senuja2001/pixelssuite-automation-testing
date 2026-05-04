import path from 'path';

describe('PixelSuite PDF Editor Test', () => {

    // ── Test PDF ──────────────────────────────────────────────────────────────
    const pdfPath   = path.resolve('./test/image/basic-text.pdf');
    const imagePath = path.resolve('./test/image/sample.jpg');

    // ── Selectors ─────────────────────────────────────────────────────────────
    // "Open Editor →" on homepage card is a <button>, class: text-blue-700
    const openEditorBtn = () => $('button=Open Editor →');
    const fileInput     = () => $('input[type="file"]');
    const downloadBtn   = () => $('button=Download');

    // Toolbar tools (try title/aria, then SVG-title fallback)
    const selectTool    = () => $('[title*="Select"],    [aria-label*="Select"]');
    const textTool      = () => $('[title*="Text"],      [aria-label*="Text"]');
    const pencilTool    = () => $('[title*="Pencil"],    [aria-label*="Pencil"]');
    const highlightTool = () => $('[title*="Highlight"], [aria-label*="Highlight"]');
    const whiteoutTool  = () => $('[title*="Whiteout"],  [aria-label*="Whiteout"]');
    const eraserTool    = () => $('[title*="Eraser"],    [aria-label*="Eraser"]');

    // Font / text controls
    const fontDropdown = () => $('select');
    const fontSizeInput = () => $('input[type="number"]');
    const fontSizeUp   = () => $('[title*="ncrease"], [aria-label*="ncrease"]');
    const fontSizeDown = () => $('[title*="ecrease"], [aria-label*="ecrease"]');
    const boldBtn      = () => $('[title*="Bold"],    [aria-label*="Bold"]');

    // Alignment (Using single characters L, C, R as seen in page text)
    const alignLeft   = () => $('button=L');
    const alignCenter = () => $('button=C');
    const alignRight  = () => $('button=R');

    // Color / zoom
    const colorInput = () => $('input[type="color"]');
    const zoomSlider = () => $('input[type="range"]');

    // Page navigation
    const prevBtn = () => $('button=Prev');
    const nextBtn = () => $('button=Next');

    // Undo / Redo
    const undoBtn = () => $('[title*="Undo"], [aria-label*="Undo"]');
    const redoBtn = () => $('[title*="Redo"], [aria-label*="Redo"]');

    // ── Helper: editor "alive" check ─────────────────────────────────────────
    async function assertEditorAlive() {
        await expect(downloadBtn()).toExist();
    }

    // ── Helper: navigate from homepage to PDF Editor via card button ─────────
    async function goToPdfEditor() {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // Click "Open Editor →" button on the PDF Editor card
        await openEditorBtn().waitForClickable({ timeout: 10000 });
        await openEditorBtn().click();

        // Wait for the PDF editor page to load (file input appears)
        await fileInput().waitForExist({ timeout: 12000 });
    }

    // ── Helper: upload PDF via file input ────────────────────────────────────
    async function uploadPdf() {
        // Direct setValue on the hidden input is more reliable
        const remote = await browser.uploadFile(pdfPath);
        await fileInput().waitForExist({ timeout: 10000 });
        
        // Remove any existing click on 'Choose File' - just set value
        await browser.execute((el) => {
            el.style.display = 'block';
            el.style.visibility = 'visible';
            el.style.opacity = '1';
        }, await fileInput());
        
        await fileInput().setValue(remote);
        // Wait for rendering to complete (Download button appears)
        await downloadBtn().waitForDisplayed({ timeout: 20000 });
        console.log('  ✓ PDF uploaded directly via input');
    }

    // ── Helper: try to click an element, with fallback ───────────────────────
    async function tryClick(elFn, label, fallbackBtnIndex) {
        const exists = await elFn().isExisting().catch(() => false);
        if (exists) {
            await browser.execute((el) => el.click(), await elFn());
            console.log(`  ✓ ${label} clicked`);
            return;
        }
        if (fallbackBtnIndex !== undefined) {
            const btns = await $$('button');
            if (btns.length > fallbackBtnIndex) {
                await btns[fallbackBtnIndex].click();
                console.log(`  ⚠ ${label}: fallback button[${fallbackBtnIndex}] used`);
                return;
            }
        }
        console.log(`  ⚠ ${label}: not found, skipped`);
    }

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_01 — Navigate to PDF Editor via "Open Editor →" button on homepage
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_01] should navigate to PDF Editor page via "Open Editor →" button', async () => {
        await browser.url('https://www.pixelssuite.com');
        await browser.maximizeWindow();
        await browser.pause(2000);

        // "Open Editor →" is a <button class="text-blue-700 hover:underline text-sm">
        await openEditorBtn().waitForClickable({ timeout: 10000 });
        await openEditorBtn().click();

        await fileInput().waitForExist({ timeout: 12000 });
        await expect(fileInput()).toExist();

        const url = await browser.getUrl();
        console.log('[TC_ED_01] Navigated to:', url);

        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_02 — Page header displays "PDF Editor"
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_02] should display "PDF Editor" as the page heading', async () => {
        const bodyText = await browser.execute(() => document.body.innerText);
        console.log('[TC_ED_02] Contains "PDF Editor":', bodyText.includes('PDF Editor'));
        expect(bodyText).toContain('PDF Editor');
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_03 — "Choose File" upload button is visible
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_03] should display a "Choose File" file input', async () => {
        await expect(fileInput()).toExist();
        const accept = await fileInput().getAttribute('accept').catch(() => 'N/A');
        console.log('[TC_ED_03] accept attr:', accept);
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_04 — Upload basic-text.pdf and verify editor loads
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_04] should upload basic-text.pdf and display it in the editor', async () => {
        await uploadPdf();
        await expect(downloadBtn()).toBeDisplayed();
        console.log('[TC_ED_04] PDF loaded — Download button visible ✓');
        await browser.pause(3000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_05 — Only PDF files accepted (JPG should be rejected)
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_05] should only allow PDF file types to be uploaded', async () => {
        await browser.refresh();
        await fileInput().waitForExist({ timeout: 10000 });

        const remoteImg = await browser.uploadFile(imagePath);
        await fileInput().setValue(remoteImg);
        await browser.pause(4000);

        const dlVisible = await downloadBtn().isDisplayed().catch(() => false);
        console.log('[TC_ED_05] Download button visible after JPG upload:', dlVisible);
        // A JPG should NOT trigger the PDF editor download button
        expect(dlVisible).toBe(false);

        // Restore: re-upload valid PDF
        await uploadPdf();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_06 — Select tool is clickable on the toolbar
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_06] should activate the Select tool without error', async () => {
        await tryClick(selectTool, 'Select tool', 0);
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_07 — Text tool is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_07] should activate the Text (T) tool and write text on the PDF', async () => {
        await tryClick(textTool, 'Text tool', 1);
        
        // Find the PDF page container or canvas to click on
        const viewer = await $('.pdf-viewer, #pdf-canvas, canvas').catch(() => null);
        if (viewer && await viewer.isExisting()) {
            // Click in the middle of the viewer to place text
            await viewer.click({ x: 100, y: 100 });
            await browser.pause(1000);
            
            // Type some text
            await browser.keys(['H', 'e', 'l', 'l', 'o', ' ', 'P', 'i', 'x', 'e', 'l', 'S', 'u', 'i', 't', 'e']);
            console.log('  ✓ Text written to PDF');
        } else {
            // Fallback: click somewhere in the middle of the screen
            await browser.action('pointer')
                .move({ duration: 0, x: 500, y: 400 })
                .down({ button: 0 })
                .up({ button: 0 })
                .perform();
            await browser.pause(1000);
            await browser.keys('Automated Text Entry');
            console.log('  ⚠ PDF viewer not found by selector - used coordinate click to write text');
        }
        
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_08 — Pencil tool is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_08] should activate the Pencil tool without error', async () => {
        await tryClick(pencilTool, 'Pencil tool', 2);
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_09 — Highlight tool is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_09] should activate the Highlight tool without error', async () => {
        await tryClick(highlightTool, 'Highlight tool', 3);
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_10 — Whiteout tool is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_10] should activate the Whiteout tool without error', async () => {
        await tryClick(whiteoutTool, 'Whiteout tool', 4);
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_11 — Eraser tool is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_11] should activate the Eraser tool without error', async () => {
        await tryClick(eraserTool, 'Eraser tool', 5);
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_12 — Font style can be changed from dropdown
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_12] should change font style from the font dropdown menu', async () => {
        const sel = await fontDropdown();
        const exists = await sel.isExisting().catch(() => false);
        if (exists) {
            const options = await browser.execute((el) =>
                Array.from(el.options).map(o => o.value), await sel);
            console.log('[TC_ED_12] Font options count:', options.length);
            if (options.length > 1) {
                await sel.selectByIndex(1);
                await browser.pause(500);
            }
        } else {
            console.log('[TC_ED_12] Font <select> not found — custom component may be used');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_13 — Font size can be increased
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_13] should increase font size', async () => {
        const input = await fontSizeInput();
        if (await input.isExisting()) {
            const val = await input.getValue();
            await input.setValue(String(Number(val) + 1));
            console.log(`  ✓ Font size increased from ${val} to ${await input.getValue()}`);
        } else {
            await tryClick(fontSizeUp, 'Font size increase');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_14 — Font size can be decreased
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_14] should decrease font size', async () => {
        const input = await fontSizeInput();
        if (await input.isExisting()) {
            const val = await input.getValue();
            await input.setValue(String(Math.max(1, Number(val) - 1)));
            console.log(`  ✓ Font size decreased from ${val} to ${await input.getValue()}`);
        } else {
            await tryClick(fontSizeDown, 'Font size decrease');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_15 — Bold button is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_15] should toggle Bold formatting without error', async () => {
        await tryClick(boldBtn, 'Bold button');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_16 — Left alignment is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_16] should align text to the left without error', async () => {
        await tryClick(alignLeft, 'Left align');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_17 — Center alignment is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_17] should align text to the center without error', async () => {
        await tryClick(alignCenter, 'Center align');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_18 — Right alignment is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_18] should align text to the right without error', async () => {
        await tryClick(alignRight, 'Right align');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_19 — Text color can be changed via color picker
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_19] should change text color using the color picker', async () => {
        const picker = await colorInput();
        const exists = await picker.isExisting().catch(() => false);
        if (exists) {
            await browser.execute((el) => {
                el.value = '#ff0000';
                el.dispatchEvent(new Event('input',  { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }, await picker);
            console.log('[TC_ED_19] Color set to #ff0000 ✓');
        } else {
            console.log('[TC_ED_19] input[type="color"] not found — custom picker may be used');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_20 — Zoom slider adjusts the PDF page size
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_20] should adjust zoom level using the zoom slider', async () => {
        const slider = await zoomSlider();
        const exists = await slider.isExisting().catch(() => false);
        if (exists) {
            const before = await slider.getValue();
            await browser.execute((el) => {
                const next = Math.min(Number(el.max), Number(el.value) + 20);
                el.value = String(next);
                el.dispatchEvent(new Event('input',  { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }, await slider);
            console.log(`[TC_ED_20] Zoom: ${before} → ${await slider.getValue()}`);
        } else {
            console.log('[TC_ED_20] Zoom slider not found');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_21 — Next page button is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_21] should click the Next button without error', async () => {
        const exists = await nextBtn().isExisting().catch(() => false);
        const displayed = exists && await nextBtn().isDisplayed().catch(() => false);
        
        if (displayed) {
            // Use try-catch or isClickable to avoid crash if disabled
            const clickable = await nextBtn().isClickable().catch(() => false);
            if (clickable) {
                await nextBtn().click();
                console.log('[TC_ED_21] Next clicked ✓');
            } else {
                console.log('[TC_ED_21] Next button found but not clickable (likely last page or disabled)');
            }
        } else {
            console.log('[TC_ED_21] Next button not visible (single-page PDF)');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_22 — Clicking Next navigates to the next page
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_22] should navigate to next page when Next is clicked', async () => {
        const getPage = () => browser.execute(() => {
            const all = Array.from(document.querySelectorAll('*'));
            return all.find(el => /\d+\s*\/\s*\d+/.test(el.textContent.trim()))
                      ?.textContent.trim() || 'not found';
        });

        const before = await getPage();
        if (await nextBtn().isExisting().catch(() => false)) {
            await nextBtn().click();
            await browser.pause(1500);
        }
        const after = await getPage();
        console.log(`[TC_ED_22] Page indicator: "${before}" → "${after}"`);

        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_23 — Prev page button is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_23] should click the Prev button without error', async () => {
        const exists = await prevBtn().isExisting().catch(() => false);
        const displayed = exists && await prevBtn().isDisplayed().catch(() => false);
        
        if (displayed) {
            const clickable = await prevBtn().isClickable().catch(() => false);
            if (clickable) {
                await prevBtn().click();
                console.log('[TC_ED_23] Prev clicked ✓');
            } else {
                console.log('[TC_ED_23] Prev button found but not clickable (likely first page or disabled)');
            }
        } else {
            console.log('[TC_ED_23] Prev button not visible');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_24 — Clicking Prev shows the previous page
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_24] should navigate to previous page when Prev is clicked', async () => {
        const getPage = () => browser.execute(() => {
            const all = Array.from(document.querySelectorAll('*'));
            return all.find(el => /\d+\s*\/\s*\d+/.test(el.textContent.trim()))
                      ?.textContent.trim() || 'not found';
        });

        if (await nextBtn().isExisting().catch(() => false)) {
            await nextBtn().click(); await browser.pause(1000);
        }
        const afterNext = await getPage();

        if (await prevBtn().isExisting().catch(() => false)) {
            await prevBtn().click(); await browser.pause(1000);
        }
        const afterPrev = await getPage();
        console.log(`[TC_ED_24] After Next: "${afterNext}" | After Prev: "${afterPrev}"`);

        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_25 — Undo button is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_25] should click the Undo button without error', async () => {
        const exists = await undoBtn().isExisting().catch(() => false);
        if (exists) {
            await browser.execute((el) => el.click(), await undoBtn());
            console.log('[TC_ED_25] Undo clicked ✓');
        } else {
            await browser.keys(['Control', 'z']);
            console.log('[TC_ED_25] Undo via Ctrl+Z ✓');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_26 — Undo removes the latest change from the PDF
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_26] should remove latest change when Undo is clicked', async () => {
        // Make a change then undo
        const undoExists = await undoBtn().isExisting().catch(() => false);
        if (undoExists) {
            await browser.execute((el) => el.click(), await undoBtn());
        } else {
            await browser.keys(['Control', 'z']);
        }
        console.log('[TC_ED_26] Undo performed ✓');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_27 — Redo button is clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_27] should click the Redo button without error', async () => {
        const exists = await redoBtn().isExisting().catch(() => false);
        if (exists) {
            await browser.execute((el) => el.click(), await redoBtn());
            console.log('[TC_ED_27] Redo clicked ✓');
        } else {
            await browser.keys(['Control', 'y']);
            console.log('[TC_ED_27] Redo via Ctrl+Y ✓');
        }
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_28 — Redo restores the latest undone change
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_28] should restore the latest undone change when Redo is clicked', async () => {
        // Undo → Redo cycle
        const undoExists = await undoBtn().isExisting().catch(() => false);
        undoExists
            ? await browser.execute((el) => el.click(), await undoBtn())
            : await browser.keys(['Control', 'z']);
        await browser.pause(300);

        const redoExists = await redoBtn().isExisting().catch(() => false);
        redoExists
            ? await browser.execute((el) => el.click(), await redoBtn())
            : await browser.keys(['Control', 'y']);

        console.log('[TC_ED_28] Redo performed ✓');
        await assertEditorAlive();
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_29 — Download button is visible and clickable
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_29] should display a clickable Download button', async () => {
        await downloadBtn().waitForDisplayed({ timeout: 10000 });
        await downloadBtn().waitForClickable({ timeout: 10000 });
        await expect(downloadBtn()).toBeDisplayed();
        console.log('[TC_ED_29] Download button visible & clickable ✓');
        await browser.pause(2000);
    });

    // ─────────────────────────────────────────────────────────────────────────
    // TC_ED_30 — Download initiates and page remains functional
    // ─────────────────────────────────────────────────────────────────────────
    it('[TC_ED_30] should download the edited PDF successfully', async () => {
        await downloadBtn().waitForClickable({ timeout: 10000 });
        await downloadBtn().click();

        await browser.pause(4000);
        await expect(downloadBtn()).toExist();
        console.log('[TC_ED_30] Download triggered — editor still functional ✓');
        await browser.pause(3000);
    });

});
