// Go, the way a player presses it: when the quest's line is small he taps it first, and it opens with its buttons.
export async function go(page) {
  const phone = await page.evaluate(() => navigator.maxTouchPoints > 0)
  const press = (sel) => (phone ? page.locator(sel).tap() : page.locator(sel).click())
  if (!(await page.locator('#advance').isVisible()) && (await page.locator('#quest').isVisible())) await press('#quest')
  await press('#advance')
}
