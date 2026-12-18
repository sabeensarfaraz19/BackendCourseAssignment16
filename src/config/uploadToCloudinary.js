const cloudinary = require("./cloudinary");

const uploadToCloudinary = async (fileBuffer) => {
    return new Promise((resolve, reject) => {

        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "student-profiles",
                resource_type: "image"
            },
            
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        uploadStream.end(fileBuffer);
    });
};

module.exports = uploadToCloudinary;