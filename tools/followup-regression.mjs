// Run each check from the app root in a fresh Playwright browser context.
import assert from "node:assert/strict";

export const checks = {
  async N13(page) {
    await page.locator("[data-route=exam]").first().click();
    await page.locator("#mock-count").selectOption("20");
    await page.getByRole("button",{name:/60분 모의고사 시작/}).click();
    await page.locator(".options label").first().click();
    await page.getByRole("button",{name:"다시 볼 문제",exact:true}).press("Enter");
    assert.match(await page.evaluate(() => document.activeElement.tagName), /^BUTTON$/);
    await page.keyboard.press("Tab");
    assert.ok(!await page.locator('input[type=radio]:focus').count());
    assert.equal(await page.locator("input[type=radio]:checked").count(), 1);
  },
};
