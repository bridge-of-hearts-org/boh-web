/* Kept free of imports so next.config.ts can use it */

/* Every width next/image may request is a separate Vercel Image
   Optimization transformation per photo, and the Hobby plan allows 5,000 a
   month (issue #98). These replace Next.js's 16 default widths with the few
   the layouts need. */

/* Fixed-size images (no vw `sizes`) request their width and twice it, each
   rounded up to one of all these widths: e.g. the 180-220px photo
   thumbnails use 256 at 1x and 512 at 2x */
export const IMAGE_SIZES = [64, 128, 256, 512];

/* Widths for images sized in vw: the enlarged facility photo and the
   homepage hero. 1920 covers a full-width photo on a 2x laptop screen */
export const DEVICE_SIZES = [640, 1080, 1920];

/* Only the default quality, so no other quality can be requested */
export const IMAGE_QUALITIES = [75];

/* Photos are named after their contents and never overwritten, so an
   optimized copy can stay cached for 31 days */
export const IMAGE_CACHE_TTL_SECONDS = 31 * 24 * 60 * 60;
