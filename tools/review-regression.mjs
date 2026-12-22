// Run each check with a fresh Playwright page at the app root.
import assert from "node:assert/strict";

export const checks = {
  async R13(page) {
    const check = async route => {
      const item = page.locator(`.main-nav [aria-current=page][data-route=${route}]`);
      await item.waitFor();
      assert.ok(await item.evaluate(node => {
        const menu = node.closest("nav").getBoundingClientRect();
        const rect = node.getBoundingClientRect();
        return rect.left >= menu.left - 1 && rect.right <= menu.right + 1;
      }), route);
    };
    await page.goto(page.url().split("#")[0] + "#exam");
    await page.reload();
    await check("exam");
    await page.locator(".brand").click();
    await check("home");
  },
};
