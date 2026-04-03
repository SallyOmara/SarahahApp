import multer from "multer";
import fs from "node:fs";

export let extensions = {
  image: ["image/jpeg", "image/png", "image/jpg", "image/webp"],
  video: ["video/mp4", "video/webm", "video/ogg"],
  pdf: ["application/pdf"],
};

export let multer_local = ({
  customPath = "general",
  allowedExtensions = [],
  maxSize = 5,
} = {}) => {
  let storage = multer.diskStorage({
    destination: function (req, file, cb) {
      let filesPath = `upload/${customPath}`;
      if (!fs.existsSync(filesPath)) {
        fs.mkdirSync(filesPath, { recursive: true });
      }
      cb(null, filesPath);
    },
    filename: function (req, file, cb) {
      let prefix = Date.now();
      let fileName = `${prefix}-${file.originalname}`;
      cb(null, fileName);
    },
  });

  let fileFilter = function (req, file, cb) {
    // console.log(file.mimetype);
    // console.log(allowedExtensions);
    if (!allowedExtensions.includes(file.mimetype)) {
      return cb(new Error("File type is not allowed"), false);
    }
    cb(null, true);
  };
  return multer({
    storage,
    fileFilter,
    limits: { fileSize: maxSize * 1024 * 1024 },
  });
};
