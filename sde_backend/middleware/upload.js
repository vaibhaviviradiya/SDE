const multer = require('multer');
const fs = require('fs');
const path = require('path');

const uploadDirectory = path.join(__dirname, '..', 'public', 'uploads');
fs.mkdirSync(uploadDirectory, { recursive: true });

// Check File Type (Sirf Images aur PDF allow karenge)
function checkFileType(file, cb) {
  const filetypes = /jpeg|jpg|png|pdf/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb('Error: Only Images and PDFs are allowed!');
  }
}

function createUpload(filenamePrefix) {
  const storage = multer.diskStorage({
    destination: uploadDirectory,
    filename: function(req, file, cb) {
      const prefix = filenamePrefix || file.fieldname;
      cb(null, prefix + '-' + Date.now() + path.extname(file.originalname));
    }
  });

  return multer({
    storage: storage,
    limits: { fileSize: 5000000 }, // 5MB limit
    fileFilter: function(req, file, cb) {
      checkFileType(file, cb);
    }
  });
}

const upload = createUpload();
upload.withFilenamePrefix = createUpload;
module.exports = upload;