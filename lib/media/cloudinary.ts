import { v2 as cloudinary } from "cloudinary";

let isConfigured = false;

function getCloudinary() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Missing Cloudinary environment variables. Check .env.local."
    );
  }

  if (!isConfigured) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
    isConfigured = true;
  }

  return { cloudinary, cloudName, apiKey, apiSecret };
}

export function signVideoUpload(projectId: string) {
  const { cloudinary, cloudName, apiKey, apiSecret } = getCloudinary();

  const timestamp = Math.round(Date.now() / 1000);
  const folder = `frameplus/projects/${projectId}`;

  // Every param signed here must be sent verbatim in the client FormData
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp },
    apiSecret
  );

  return {
    signature,
    timestamp,
    folder,
    cloudName,
    apiKey,
  };
}

export function getVideoThumbnailUrl(publicId: string) {
  const { cloudinary } = getCloudinary();

  // `start_offset: "auto"` avoids picking a black fade-in frame at 00:00
  return cloudinary.url(publicId, {
    resource_type: "video",
    format: "jpg",
    transformation: [
      {
        start_offset: "auto",
        width: 960,
        crop: "limit",
        quality: "auto",
        fetch_format: "auto",
      },
    ],
  });
}

export async function deleteVideoAsset(publicId: string) {
  const { cloudinary } = getCloudinary();

  // `resource_type: "video"` is mandatory; omitting it defaults to "image" and fails silently
  return cloudinary.uploader.destroy(publicId, {
    resource_type: "video",
    invalidate: true,
  });
}
