"use server";

import cloudinary from "@/lib/cloudinary";

export type UploadResult = {
  success: boolean;
  url?: string;
  publicId?: string;
  message?: string;
};

export async function uploadImageAction(
  formData: FormData,
): Promise<UploadResult> {
  try {
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return {
        success: false,
        message: "No image selected.",
      };
    }

    if (!file.type.startsWith("image/")) {
      return {
        success: false,
        message: "Only image files are allowed.",
      };
    }

    const MAX_SIZE = 5 * 1024 * 1024;

    if (file.size > MAX_SIZE) {
      return {
        success: false,
        message: "Image size cannot exceed 5MB.",
      };
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
    }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder: "orders",
            resource_type: "image",
          },
          (error, result) => {
            if (error || !result) {
              reject(error || new Error("Upload failed."));
              return;
            }

            resolve(result);
          },
        )
        .end(buffer);
    });

    return {
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    };
  } catch (error) {
    console.error("Image upload error:", error);

    return {
      success: false,
      message: "Image upload failed. Please try again.",
    };
  }
}
