import { test, expect, Page } from "@playwright/test";

/* Finds a facility with a Managed By value through the directory filter's
   suggestions, and returns its slug and organisation */
async function findManagedFacility(
    page: Page,
): Promise<{ slug: string; org: string }> {
    await page.goto("/directory");
    await page.getByLabel("Managed By").click();
    const suggestions = page.locator("#managedBy-suggestions li");
    await expect(suggestions.first()).toBeVisible({ timeout: 5000 });
    /* textContent keeps repeated spaces that innerText would collapse */
    const org = ((await suggestions.first().textContent()) ?? "").trim();
    expect(org).not.toBe("");

    await page.goto(`/directory?managedBy=${encodeURIComponent(org)}`);
    const link = page.locator('a[href^="/facility/"]').first();
    await expect(link).toBeVisible({ timeout: 10000 });
    const href = (await link.getAttribute("href")) ?? "";
    const slug = href.replace("/facility/", "");
    expect(slug).not.toBe("");

    return { slug, org };
}

test.describe("Managed By on the facility profile page", () => {
    test("shows the managing organisation", async ({ page }) => {
        const { slug, org } = await findManagedFacility(page);

        await page.goto(`/facility/${slug}`);
        const managedBy = page.getByTestId("facility-managed-by");
        await expect(managedBy).toBeVisible();
        await expect(managedBy).toContainText("Managed By:");
        await expect(managedBy).toContainText(org.replace(/\s+/g, " "));
    });

    test("shows the Sinhala label on the Sinhala page", async ({ page }) => {
        const { slug } = await findManagedFacility(page);

        await page.goto(`/si/facility/${slug}`);
        const managedBy = page.getByTestId("facility-managed-by");
        await expect(managedBy).toBeVisible();
        await expect(managedBy).toContainText("කළමනාකරණය:");
    });
});
