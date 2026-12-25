// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";

export const checks = {
  async H06(page) {
    const route = name => page.click('[data-route="' + name + '"]');
    const press = name => page.getByRole("button", {name, exact:true}).first().click();
    await route("practice");
    await press("오늘의 10문제 →");
    await page.locator(".question input").first().check();
    await press("정답 확인");
    await press("다음 문제 →");
    await page.locator(".question input").first().check();
    await press("확실해요");
    const before = await page.innerText(".practice-top");
    await route("learn");
    await press("시작점 찾기");
    assert(await page.isVisible("#confirm-dialog"), "Starting a diagnostic needs confirmation");
    await page.click("#confirm-no");
    await route("practice");
    assert.equal(await page.innerText(".practice-top"), before);
    assert.equal(await page.locator(".question input:checked").count(), 1);
    await route("learn");
    await press("시작점 찾기");
    await page.click("#confirm-yes");
    await page.locator(".practice-top").waitFor();
    assert.match(await page.innerText(".practice-top"), /14/);
    assert.equal(await page.locator(".question input:checked").count(), 0);
  },
};
