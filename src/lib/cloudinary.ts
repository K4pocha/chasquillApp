import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export { cloudinary };

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];
export const ALLOWED_DOC_TYPES = ["application/pdf"];
export const MAX_IMAGE_SIZE = 8 * 1024 * 1024; // 8 MB
export const MAX_DOC_SIZE = 5 * 1024 * 1024;   // 5 MB

export async function uploadImage(
  fileBuffer: Buffer,
  options: {
    folder: string;
    publicId?: string;
    transformation?: object[];
  }
) {
  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    const uploadOptions = {
      folder: `chasquilla/${options.folder}`,
      public_id: options.publicId,
      resource_type: "image" as const,
      transformation: options.transformation ?? [
        { quality: "auto:good" },
        { fetch_format: "auto" },
      ],
    };

    cloudinary.uploader
      .upload_stream(uploadOptions, (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload failed"));
        resolve({ url: result.secure_url, publicId: result.public_id });
      })
      .end(fileBuffer);
  });
}

export async function uploadDocument(
  fileBuffer: Buffer,
  options: { folder: string; publicId?: string }
) {
  return new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: `chasquilla/${options.folder}`,
          public_id: options.publicId,
          resource_type: "raw",
        },
        (error, result) => {
          if (error || !result)
            return reject(error ?? new Error("Upload failed"));
          resolve({ url: result.secure_url, publicId: result.public_id });
        }
      )
      .end(fileBuffer);
  });
}

export async function deleteAsset(publicId: string, resourceType: "image" | "raw" = "image") {
  return cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
}
