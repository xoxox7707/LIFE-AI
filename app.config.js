const sharp = require("sharp");
const path = require("path");

module.exports = async ({ config }) => {
  const assetsDir = path.join(__dirname, "assets");
  await sharp(path.join(assetsDir, "icon.svg"))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, "icon.png"));
  await sharp(path.join(assetsDir, "adaptive-icon.svg"))
    .resize(1024, 1024)
    .png()
    .toFile(path.join(assetsDir, "adaptive-icon.png"));
  await sharp(path.join(assetsDir, "splash.svg"))
    .resize(1080, 1920)
    .png()
    .toFile(path.join(assetsDir, "splash.png"));
  return config;
};
