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
  async I05(page) {
    const press = name => page.getByRole("button", { name, exact: true }).first().click();
    await page.click('[data-route="practice"]');
    await press("오늘의 10문제 →");
    await page.locator(".question input").first().check();
    await press("정답 확인");
    await press("다음 문제 →");
    await page.locator(".question input").first().check();
    await press("확실해요");
    const snapshot = async () => [await page.innerText(".practice-top"),
      await page.inputValue(".question input:checked"), await page.innerText(".question")];
    const before = await snapshot();
    await press("연습 목록");
    assert(await page.isVisible("#confirm-dialog"));
    await page.click("#confirm-no");
    assert.deepEqual(await snapshot(), before);
    await press("연습 목록");
    await page.click("#confirm-yes");
    await press("오늘의 10문제 →");
    assert.match(await page.innerText(".practice-top"), /1\s*\/\s*10/);
    await press("연습 목록");
    assert.equal(await page.isVisible("#confirm-dialog"), false);
  },
};
