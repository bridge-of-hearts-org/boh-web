import { describe, expect, it } from "vitest";
import { getImgProps } from "next/dist/shared/lib/get-img-props";
import { imageConfigDefault } from "next/dist/shared/lib/image-config";
import defaultLoader from "next/dist/shared/lib/image-loader";

import {
    DEVICE_SIZES,
    IMAGE_CACHE_TTL_SECONDS,
    IMAGE_QUALITIES,
    IMAGE_SIZES,
} from "@/utils/imageConfig";

const config = {
    ...imageConfigDefault,
    deviceSizes: DEVICE_SIZES,
    imageSizes: IMAGE_SIZES,
    allSizes: [...IMAGE_SIZES, ...DEVICE_SIZES].sort((a, b) => a - b),
    qualities: IMAGE_QUALITIES,
};

const PHOTO = "https://example.com/slug/photo.jpg";

/* The widths next/image puts in an image's srcset with this config */
const srcSetWidths = (props: {
    width: number;
    height: number;
    sizes?: string;
}): number[] => {
    const { props: imgProps } = getImgProps(
        { src: PHOTO, alt: "", ...props },
        {
            defaultLoader,
            imgConf: config,
            showAltText: false,
            blurComplete: false,
        },
    );
    return (imgProps.srcSet ?? "")
        .split(", ")
        .map((entry) =>
            Number(
                new URL(entry.split(" ")[0], "https://x").searchParams.get("w"),
            ),
        );
};

describe("image config", () => {
    it("drops Next.js's largest default widths", () => {
        const all = [...IMAGE_SIZES, ...DEVICE_SIZES];
        expect(all).not.toContain(2048);
        expect(all).not.toContain(3840);
        expect(all.length).toBeLessThan(16);
    });

    it("allows only the default quality", () => {
        expect(IMAGE_QUALITIES).toEqual([75]);
    });

    it("caches optimized images for at least a month", () => {
        expect(IMAGE_CACHE_TTL_SECONDS).toBeGreaterThanOrEqual(
            30 * 24 * 60 * 60,
        );
    });

    it.each([
        ["directory listing photo", 180],
        ["admin form photo", 200],
        ["facility page thumbnail", 220],
    ])("gives a %s the same two widths", (_name, size) => {
        expect(srcSetWidths({ width: size, height: size })).toEqual([256, 512]);
    });

    it("gives the enlarged facility photo at most four widths", () => {
        const widths = srcSetWidths({
            width: 1024,
            height: 768,
            sizes: "(max-width: 1024px) 90vw, (max-width: 1768px) 70vw, 50vw",
        });
        expect(widths).toEqual([512, 640, 1080, 1920]);
    });
});
