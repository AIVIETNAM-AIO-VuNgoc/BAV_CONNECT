// Standalone Node/Next deploy by default; opt-in static export for demo hosting.
const staticExport = process.env.STATIC_EXPORT === 'true';
export default {
  ...(staticExport ? { output: 'export', trailingSlash: true } : {}),
  images: { unoptimized: true },
};
