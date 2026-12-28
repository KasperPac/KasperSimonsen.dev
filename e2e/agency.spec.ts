import { test, expect } from "@playwright/test";

test("agency is readable, routes visitors to services, and keeps industrial work separate", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  const modelRequests: string[] = [];
  page.on("request", request => { if (/\.(glb|gltf)(?:\?|$)/.test(request.url())) modelRequests.push(request.url()); });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/agency");
  await expect(page.getByRole("heading", { level: 1, name: "Our website needs to work better." })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send enquiry", exact: true })).toBeEnabled();
  await expect(page.locator("#services .svc-name")).toHaveCount(4);
  // One canvas, for the hero's devices, and one small model file. The office itself is not loaded here.
  await expect(page.locator("canvas")).toHaveCount(1);
  await expect(page.locator('#services')).not.toContainText("Industrial automation");
  await expect(page.getByRole("link", { name: "Industrial automation" })).toHaveAttribute("href", "/services/industrial-automation");
  await expect(page.locator("#services .svc-panel:visible")).toContainText("Booking tools");
  await page.getByRole("button", { name: "AI & automation" }).click();
  await expect(page.locator("#services")).toContainText("Talk about AI & automation");
  const missingAnchors = await page.locator('a[href^="#"]').evaluateAll(links => links.map(link => link.getAttribute("href")!.slice(1)).filter(id => !document.getElementById(id)));
  expect(missingAnchors).toEqual([]);
  expect(await page.locator("img").evaluateAll(images => images.every(img => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0))).toBe(true);
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); window.scrollTo({ top: 0, behavior: "instant" }); });
  await page.screenshot({ path: "test-results/agency-desktop-top.png" });
  await page.screenshot({ path: "test-results/agency-desktop.png", fullPage: true });
  expect(modelRequests.map(url => new URL(url).pathname)).toEqual(["/models/devices.glb"]);
  expect(errors).toEqual([]);
});

test("the chosen design: real work up top, a sketch per service, the example as a sequence, buttons that follow their ground", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/agency");
  // The hero: five answers, one pill each, and a screen for each. Only the current screen is exposed.
  const hero = page.locator(".lead");
  await expect(hero.getByRole("group", { name: "What needs to work better" }).getByRole("button")).toHaveCount(5);
  await expect(hero.locator(".lead-screen[data-on]")).toHaveCount(1);
  await hero.getByRole("button", { name: "Our quoting" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Our quoting needs to work better." })).toBeVisible();
  await expect(hero.locator(".lead-cap")).toHaveText("Pac HubQuotes and job documents in one register");
  await expect(hero.locator(".lead-screen[data-on] img")).toHaveAttribute("src", /pac-hub-documents/);
  await expect(hero.locator(".lead-cta")).toHaveText(/Talk about AI & automation/);
  // The stage fills the screen under the header at rest; the device is cut off by its bottom edge on purpose.
  expect(await hero.locator(".lead-stage").evaluate(stage => { const box = stage.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight + 1; })).toBe(true);
  await expect(page.locator("#services h2")).toHaveText("Services we offer");
  await expect(page.locator("#services .svc-device")).toHaveCount(4);
  await expect(page.locator("#ai-agents ol > li")).toHaveCount(3);
  await expect(page.locator("#ai-agents ol > li").first()).toContainText("An enquiry arrives");
  // Each step shows an example screen. They are pictures: hidden from assistive technology, with the
  // step's own description standing in, and their "buttons" are not controls.
  await expect(page.locator('#ai-agents ol > li > .agent-screen[aria-hidden="true"]')).toHaveCount(3);
  await expect(page.locator("#ai-agents ol > li").nth(1)).toContainText("prepares a draft response");
  await expect(page.getByRole("button", { name: "Approve and send" })).toHaveCount(0);
  await expect(page.locator("#ai-agents")).toContainText("One example.");
  // One note beside the drawn door.
  await expect(page.locator(".office-door-note")).toHaveCount(1);
  await expect(page.getByText("Start with a conversation.")).toHaveCount(0);
  // Buttons follow their ground: ink on yellow and white, yellow on ink.
  const background = (selector: string) => page.locator(selector).first().evaluate(element => getComputedStyle(element).backgroundColor);
  const ink = await background("#contact"), yellow = await background(".lead-tag");
  // The top is white, and yellow sits only behind the answer.
  const white = await background(".agency-bar");
  expect(white).toBe("rgb(255, 255, 255)");
  expect(await background(".lead")).toBe(white);
  expect(yellow).not.toBe(white);
  expect(await background(".lead-cta")).toBe(ink);
  expect(await background(".nav-contact")).toBe(ink);
  expect(await background("#work .button")).toBe(ink);
  expect(await background('.enquiry-form button[type="submit"]')).toBe(yellow);
  // The sections have no label above their headings.
  await expect(page.locator(".section-label")).toHaveCount(0);
});

test("enquiry validates, retains input on failure, and reports confirmed success", async ({ page }) => {
  await page.goto("/agency#contact");
  const submit = page.getByRole("button", { name: "Send enquiry", exact: true });
  await submit.click();
  expect(await page.locator('input[name="name"]').evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
  await page.getByLabel("Your name", { exact: true }).fill("Agency preview test");
  await page.getByLabel("Email address", { exact: true }).fill("preview@example.com");
  await page.getByLabel("Business name").fill("Test business");
  await page.getByLabel("What would you like help with?").selectOption("AI agents & automation");
  await page.getByLabel("A little about what you need").fill("An agent to help prepare customer enquiries for review.");
  await page.getByLabel("How did you hear about us?").selectOption("Facebook or Instagram");
  let payload: Record<string, string> | undefined;
  let succeed = false;
  await page.route("**/api/contact", async route => {
    payload = route.request().postDataJSON();
    await route.fulfill({ status: succeed ? 200 : 500, contentType: "application/json", body: JSON.stringify(succeed ? { ok: true } : { error: "Test failure" }) });
  });
  await submit.click();
  await expect(page.locator(".enquiry-form").getByRole("alert")).toContainText("couldn’t be sent");
  await expect(page.getByLabel("A little about what you need")).toHaveValue("An agent to help prepare customer enquiries for review.");
  succeed = true;
  await submit.click();
  await expect(page.getByRole("status")).toContainText("Your enquiry is with us");
  expect(payload).toEqual({ name: "Agency preview test", email: "preview@example.com", subject: "KS Agency enquiry: AI agents & automation", message: "Business: Test business\n\nHeard about us: Facebook or Instagram\n\nAn agent to help prepare customer enquiries for review." });
});

test("phone navigation and content fit narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/agency");
  await page.getByText("Menu", { exact: true }).click();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Our work" }).click();
  await expect(page).toHaveURL(/#work$/);
  await page.getByText("Menu", { exact: true }).click();
  await page.goto("/agency");
  await expect(page.getByRole("button", { name: "Send enquiry", exact: true })).toBeEnabled();
  await page.screenshot({ path: "test-results/agency-phone-top.png" });
  await page.screenshot({ path: "test-results/agency-phone.png", fullPage: true });
  for (const width of [320, 390, 768, 820, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `layout at ${width}px`).toBe(true);
  }
});

test("services and direct contact work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto("http://localhost:3010/agency");
  await expect(page.getByRole("heading", { name: "Digital support", exact: true })).toBeVisible();
  await expect(page.locator(".enquiry-form input").first()).toBeDisabled();
  await expect(page.getByRole("link", { name: "Email us directly" })).toHaveAttribute("href", "mailto:hello@kaspersimonsen.dev");
  await expect(page.locator('.contact-copy a[href^="mailto:"]')).toHaveAttribute("href", "mailto:hello@kaspersimonsen.dev");
  // Without JavaScript every service is open.
  await expect(page.locator("#services .svc-panel:visible")).toHaveCount(4);
  await context.close();
});
