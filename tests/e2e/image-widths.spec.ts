import { test, expect, Locator } from "@playwright/test";

/* A facility we know exists with photos */
const FACILITY_SLUG = "children-of-joy-childrens-home-wattala";

/* The `w` widths an image's srcset asks the image optimizer for */
const srcSetWidths = async (img: Locator): Promise<number[]> => {
    const srcSet = (await img.getAttribute("srcset")) ?? "";
    return srcSet.split(", ").map((entry) => {
        const url = new URL(entry.split(" ")[0], "https://example.com");
        return Number(url.searchParams.get("w"));
    });
};

/* Each width is a billable Image Optimization transformation (issue #98) */
test.describe("Optimized image widths", () => {
    test("facility thumbnails ask for only a 1x and a 2x width", async ({
        page,
    }) => {
        await page.goto(`/facility/${FACILITY_SLUG}`);
        const thumbnail = page.locator(".carousel-scrollbar img").first();
        await expect(thumbnail).toBeVisible({ timeout: 10000 });

        expect(await srcSetWidths(thumbnail)).toEqual([256, 512]);
    });

    test("the enlarged photo asks for no huge widths", async ({ page }) => {
        await page.goto(`/facility/${FACILITY_SLUG}`);
        await page.locator(".carousel-scrollbar img").first().click();
        const enlarged = page.locator(".fixed.inset-0 img").first();
        await expect(enlarged).toBeVisible();

        const widths = await srcSetWidths(enlarged);
        expect(widths.length).toBeLessThanOrEqual(4);
        expect(Math.max(...widths)).toBeLessThanOrEqual(1920);
    });

    test("directory listing photos ask for only a 1x and a 2x width", async ({
        page,
    }) => {
        /* Enough listings that some have photos, whichever database the
           deployment reads */
        await page.goto("/directory?itemsPerPage=100");
        const photo = page
            .getByTestId("listing-photo-carousel")
            .first()
            .locator("img");
        await expect(photo).toBeVisible({ timeout: 10000 });

        expect(await srcSetWidths(photo)).toEqual([256, 512]);
    });
});
