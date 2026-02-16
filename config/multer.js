 const multer = require("multer");
const path = require("path");

// storage settings
const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "public/uploads");

    },

    filename: function (req, file, cb) {

        cb(null, Date.now() + path.extname(file.originalname));

    }

});

// upload variable
const upload = multer({
    storage: storage
});

// export it
module.exports = upload;
