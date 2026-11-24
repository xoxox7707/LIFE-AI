const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
async function main() {
  const root = path.resolve(__dirname, "..");
  const assets = path.join(root, "assets");
  fs.mkdirSync(assets, { recursive: true });
  await sharp(path.join(assets, "icon.svg")).resize(1024, 1024).png().toFile(path.join(assets, "icon.png"));
  await sharp(path.join(assets, "adaptive-icon.svg")).resize(1024, 1024).png().toFile(path.join(assets, "adaptive-icon.png"));
  await sharp(path.join(assets, "splash.svg")).resize(1080, 1920).png().toFile(path.join(assets, "splash.png"));
  console.log("LIFE AI icon, adaptive icon and splash assets generated.");
}
main().catch((error) => { console.error(error); process.exit(1); });
