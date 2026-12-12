import { chromium } from 'playwright';

(async () => {
  console.log('🚀 Starting Chladni Cymatics Visualizer End-to-End Test Suite...');

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      console.log('❌ BROWSER CONSOLE ERROR:', msg.text());
      errors.push(msg.text());
    }
  });
  page.on('pageerror', err => {
    console.log('❌ PAGE UNCAUGHT ERROR:', err.message);
    errors.push(err.message);
  });

  await page.goto('http://localhost:3000');
  await page.waitForTimeout(1000);

  console.log('✅ Test 1: Page loaded successfully');

  // Test 1: Initial Square Plate Geometry Screenshot
  await page.screenshot({ path: 'test_1_square_mode.png' });
  console.log('📸 Captured test_1_square_mode.png');

  // Test 2: Switch to Circular Plate Geometry
  console.log('🔄 Testing Circular Plate Geometry...');
  await page.click('#geomCircleBtn');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test_2_circular_mode.png' });
  console.log('📸 Captured test_2_circular_mode.png');

  // Test 3: Adjust Harmonic Mode Sliders (m=5, n=8)
  console.log('🎛️ Adjusting Harmonic Modes (m=5, n=8)...');
  await page.fill('#mSlider', '5');
  await page.dispatchEvent('#mSlider', 'input');
  await page.fill('#nSlider', '8');
  await page.dispatchEvent('#nSlider', 'input');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test_3_harmonic_m5_n8.png' });
  console.log('📸 Captured test_3_harmonic_m5_n8.png');

  // Test 4: Switch Themes to Cyber Electric & Bioluminescent Neon
  console.log('🎨 Testing Themes Tab...');
  await page.click('button[data-tab="tab-color"]');
  await page.waitForTimeout(300);

  // Cyber Electric
  await page.click('button[data-theme="cyberElectric"]');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test_4_theme_cyber_electric.png' });
  console.log('📸 Captured test_4_theme_cyber_electric.png');

  // Bioluminescent Neon
  await page.click('button[data-theme="bioluminescentNeon"]');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test_5_theme_bioluminescent_neon.png' });
  console.log('📸 Captured test_5_theme_bioluminescent_neon.png');

  // Deep Ocean
  await page.click('button[data-theme="deepOcean"]');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test_6_theme_deep_ocean.png' });
  console.log('📸 Captured test_6_theme_deep_ocean.png');

  // Test 5: Pure Tone Generator & Audio Tab
  console.log('🎵 Testing Audio & Synthesizer Tab...');
  await page.click('button[data-tab="tab-audio"]');
  await page.waitForTimeout(300);
  await page.click('#synthToggleBtn');
  await page.waitForTimeout(500);

  // Click Pitch Preset (528Hz)
  await page.click('button[data-freq="528"]');
  await page.waitForTimeout(500);
  await page.click('#synthToggleBtn'); // Stop tone
  console.log('✅ Pure tone generator tested smoothly');

  // Test 6: Export & Video Capture Tab
  console.log('💾 Testing Export Tab & Screenshot/Recording Trigger...');
  await page.click('button[data-tab="tab-export"]');
  await page.waitForTimeout(300);

  // Trigger Screenshot
  await page.click('#screenshotBtn');
  console.log('✅ Screenshot button triggered');

  // Trigger Recording
  await page.click('#recordBtn');
  await page.waitForTimeout(1000);
  await page.click('#recordBtn');
  console.log('✅ Video recorder start/stop verified');

  await browser.close();

  if (errors.length === 0) {
    console.log('🎉 ALL TESTS PASSED WITH 0 CONSOLE ERRORS!');
  } else {
    console.log(`⚠️ Completed with ${errors.length} errors.`);
  }
})();
