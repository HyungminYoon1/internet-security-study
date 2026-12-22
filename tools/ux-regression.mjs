// Playwright checks. Supply a fresh page at the app root for each case.
import assert from "node:assert/strict";

export const checks = {
  async W03(page) {
    for (const [width,height] of [[844,390],[1024,600]]) {
      await page.setViewportSize({width,height});
      await page.reload();
      let count = 0;
      for (let i=0; i<14; i++) {
        await page.keyboard.press('Tab');
        const link = page.locator('.sidebar a:focus');
        if (await link.count()) {
          count++;
          const b = await link.boundingBox();
          assert.ok(b.y >= 0 && b.y+b.height <= height, await link.innerText());
        }
      }
      assert.ok(count >= 10);
    }
  }
};
