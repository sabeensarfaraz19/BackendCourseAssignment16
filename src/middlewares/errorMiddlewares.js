
function uploadErrorHandler(err, req, res, next) {

    if (err instanceof require("multer").MulterError) {

        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                success: false,
                message: "Image size must not exceed 2 MB"
            });
        }
    }

    if (err.message === "Only JPG, JPEG and PNG images are allowed") {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    next(err);
}

module.exports = { uploadErrorHandler };
