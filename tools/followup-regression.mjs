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
  async F03(page) {
    const guarded = () => page.evaluate(() =>
      !window.dispatchEvent(new Event("beforeunload", {cancelable:true})));
    await page.locator("[data-route=exam]").first().click();
    await page.locator("#mock-count").selectOption("20");
    await page.getByRole("button",{name:/60분 모의고사 시작/}).click();
    await page.locator(".options label").first().click();
    assert.equal(await guarded(), false);
    const peer = await page.context().newPage();
    await peer.goto(page.url());
    await peer.locator(".number-grid button").nth(1).click();
    await peer.locator(".options label").first().click();
    await page.bringToFront();
    await page.locator("#storage-notice").waitFor();
    assert.equal(await guarded(), false, "no pending answer yet");
    await page.locator(".number-grid button").nth(2).click();
    await page.locator(".options label").first().click();
    assert.ok(await guarded(), "protect unsaved answers on unload");
    assert.match(await page.locator("#storage-mode").textContent(), /이 탭에만/);
    await page.locator("#storage-notice a").click();
    const answers = async name => {
      const download = page.waitForEvent("download");
      await page.getByRole("button",{name,exact:true}).click();
      const {readFile} = await import("node:fs/promises");
      const data = JSON.parse(await readFile(await (await download).path(),"utf8"));
      if(name==="기기 최신 기록 보관"){
        assert.equal(data.app,"internet-security-study");
        await page.locator("#backup-file").setInputFiles({
          name:"latest.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))
        });
        await page.getByText("검사한 백업으로 복원",{exact:true}).waitFor();
        await page.getByRole("button",{name:"취소",exact:true}).click();
      }
      const exam = (data.state ?? data).activeExam;
      return exam.questionIds.map((id,i) => exam.answers[id]!=null ? i+1 : 0).filter(Boolean);
    };
    assert.deepEqual(await answers("현재 기록 내려받기"), [1,3]);
    assert.deepEqual(await answers("기기 최신 기록 보관"), [1,2]);
    assert.deepEqual(await answers("저장 원본 보관"), [1]);
    assert.ok(await guarded(), "downloading is not a successful save");
  },
};
