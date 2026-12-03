const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const src = path.join(root, "Surat izin orang tua.pdf");
const destDir = path.join(root, "server", "public", "templates");
const dest = path.join(destDir, "surat_izin_orang_tua.pdf");

if (!fs.existsSync(src)) {
  console.error("Source file not found:", src);
  process.exit(1);
}

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

try {
  fs.renameSync(src, dest);
  console.log("Moved:", src, "->", dest);
} catch (err) {
  console.error("Failed to move file:", err);
  process.exit(2);
}
