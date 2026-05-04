# Defects Report

Date: 2026-04-18
Project: pixel-automation
Run mode: full non-debug e2e suite using wdio.fast.conf.js
Report source: allure-results/*-result.json

## Execution Summary
- Passed: 146
- Failed: 2
- Broken: 14
- Total non-passed defects: 16

## Defect List
1. Status: broken
  Spec: test/compressToGif.e2e.js
  Test: [TC_GIF_008] should reject non-GIF files (e.g., JPG)
  Message: Element <input type="file" accept="image/*" class="hidden" /> did not become interactable
  Screenshot: allure-results/9b34fb7b-30c3-4a69-a572-96344f825086-attachment.png

2. Status: broken
  Spec: test/color.e2e.js
  Test: should select JPG format and perform conversion
  Message: Can't call click on element with selector "button*=Download" because element wasn't found
  Screenshot: allure-results/a477977c-52ea-4af1-8398-0c37026b4624-attachment.png

3. Status: broken
  Spec: test/color.e2e.js
  Test: should upload a valid image and show preview
  Message: Unsupported type: function
  Screenshot: allure-results/a6cced72-8eed-45ca-88f8-acfaf029c136-attachment.png

4. Status: failed
  Spec: test/compressImage.e2e.js
  Test: [TC_COMP_005] should adjust the quality slider dynamically
  Message: expect(received).toBe(expected) Expected: "50" Received: "1"
  Screenshot: allure-results/6b806e06-6061-4555-b970-b39c88bfb0f2-attachment.png

5. Status: broken
  Spec: test/color.e2e.js
  Test: should show error for files larger than 20MB
  Message: ENOENT missing file test/image/large_image_25mb.jpg

6. Status: broken
  Spec: test/imageEnlarger.e2e.js
  Test: should navigate to Image Enlarger and upscale an image
  Message: element ("input[type=\"number\"]") still not existing after 5000ms
  Screenshot: allure-results/16e11abb-6d5e-4166-9dc0-49aea79ca1b6-attachment.png

7. Status: broken
  Spec: test/compressToGif.e2e.js
  Test: [TC_GIF_009] should process compression in a reasonable timeframe
  Message: gifPath is not defined
  Screenshot: allure-results/4c75be43-2c2a-4ffb-9487-bee6dace57f1-attachment.png

8. Status: broken
  Spec: test/compressToGif.e2e.js
  Test: [TC_GIF_006] should attempt compression and handle outcome
  Message: Can't call click on element with selector "button=Compress GIF" because element wasn't found
  Screenshot: allure-results/6ea780cd-e0c5-4eb1-a202-b8a7a7b51659-attachment.png

9. Status: broken
  Spec: test/compressToGif.e2e.js
  Test: [TC_GIF_007] should allow retrying compression with different settings
  Message: Unsupported type: function
  Screenshot: allure-results/ab146f40-ca47-4e7b-9f0e-d454778c672c-attachment.png

10. Status: broken
   Spec: test/color.e2e.js
   Test: should clear the workspace using Clear button
   Message: element ("button=Clear") still not clickable after 15000ms
   Screenshot: allure-results/5f0e9077-20b5-42e3-9826-48665ec32c49-attachment.png

11. Status: broken
   Spec: test/compressToGif.e2e.js
   Test: [TC_GIF_002] should upload a valid GIF and show preview/controls
   Message: gifPath is not defined
   Screenshot: allure-results/06b70a19-4b2c-4767-afda-80fea588ba33-attachment.png

12. Status: broken
   Spec: test/compressImage.e2e.js
   Test: [TC_COMP_004] should change the output format correctly
   Message: Option with attribute "value=webp" not found
   Screenshot: allure-results/2e12add4-8998-4c8e-9a5d-c678defcd966-attachment.png

13. Status: broken
   Spec: test/compressToPng.e2e.js
   Test: [TC_PNG_005] should reject non-PNG files (e.g., JPG)
   Message: Element <input type="file" accept="image/*" class="hidden" /> did not become interactable
   Screenshot: allure-results/36efe18f-1ba1-455e-9e74-66da2dd23ea8-attachment.png

14. Status: failed
   Spec: test/color.e2e.js
   Test: should maintain layout on mobile view
   Message: Expect input[type="file"] to be displayed; received not displayed
   Screenshot: allure-results/b3b4c05d-1085-4b86-bd90-58ecb0569708-attachment.png

15. Status: broken
   Spec: test/color.e2e.js
   Test: should navigate from Home to To JPG page
   Message: selector a[href="/convert-to-jpg"] not found
   Screenshot: allure-results/bd8c4168-94dc-4a0d-8d26-bffcd32f713b-attachment.png

16. Status: broken
   Spec: test/color.e2e.js
   Test: should allow navigation via Tab key
   Message: received?.getElement is not a function
   Screenshot: allure-results/0b828413-9ff0-4345-b287-b12dc51ba9d9-attachment.png

## Evidence
- HTML report: allure-report/index.html
- Raw results: allure-results/
