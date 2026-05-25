const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test.describe('Cursor Tracking', () => {
  test.beforeEach(async ({ page }) => {
    // Intercept requests to external CDNs and return empty responses
    await page.route('**/*.{js,css}', route => {
      if (route.request().url().includes('cdnjs') || route.request().url().includes('googleapis')) {
        route.fulfill({ status: 200, body: '' });
      } else {
        route.continue();
      }
    });

    // Mock Three and GSAP directly on the page before loading the HTML
    await page.addInitScript(() => {
      window.THREE = {
        Scene: class { add() {} },
        PerspectiveCamera: class { position = {} },
        WebGLRenderer: class { setSize() {} render() {} },
        TorusKnotGeometry: class {},
        MeshPhongMaterial: class {},
        Mesh: class { rotation = { y: 0 } },
        PointLight: class { position = { set() {} } }
      };
      window.gsap = {
        registerPlugin: () => {},
        utils: { toArray: () => [] },
        from: () => {}
      };
      window.ScrollTrigger = {};
    });

    const htmlPath = path.resolve(__dirname, '../index.html');
    await page.goto(`file://${htmlPath}`, { waitUntil: 'load' });
  });

  test('should move cursor dot and aura when window innerWidth >= 1024', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });

    const dot = page.locator('#cursor');
    const aura = page.locator('#cursor-aura');

    // Make sure dot exists
    await expect(dot).toBeAttached();

    // Trigger a mouse move event
    await page.mouse.move(500, 400);

    const getStyles = async (locator) => locator.evaluate(node => ({ left: node.style.left, top: node.style.top }));

    await expect(async () => {
        const styles = await getStyles(dot);
        expect(styles.left).toBe('500px');
        expect(styles.top).toBe('400px');
    }).toPass();

    // Wait for the setTimeout in the aura movement (40ms)
    await expect(async () => {
        const styles = await getStyles(aura);
        expect(styles.left).toBe('488px'); // 500 - 12
        expect(styles.top).toBe('388px');  // 400 - 12
    }).toPass();
  });

  test('should not move cursor dot and aura when window innerWidth < 1024', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });

    const dot = page.locator('#cursor');

    await expect(dot).toBeAttached();

    await page.mouse.move(500, 400);

    await page.waitForTimeout(100);

    const left = await dot.evaluate(node => node.style.left);
    expect(left).toBe('');
  });
});
