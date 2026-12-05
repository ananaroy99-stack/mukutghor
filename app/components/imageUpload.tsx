"use client";

import { uploadImageAction } from "@/actions/upload";
import { OrderImage } from "@/types/order";
import { ImagePlus, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";

type Props = {
  images: OrderImage[];
  onChange: (images: OrderImage[]) => void;
};

export default function ImageUpload({ images, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const MAX_IMAGES = 5;

  const uploadImage = async (file: File): Promise<OrderImage> => {
    const formData = new FormData();
    formData.append("image", file);

    const result = await uploadImageAction(formData);

    if (!result.success || !result.url || !result.publicId) {
      throw new Error(result.message || "Image upload failed.");
    }

    return {
      url: result.url,
      publicId: result.publicId,
    };
  };
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);

    if (!files.length) return;

    if (images.length + files.length > MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images allowed.`);
      e.target.value = "";
      return;
    }

    setUploading(true);
    setError("");

    try {
      const uploadedImages: OrderImage[] = [];

      for (const file of files) {
        if (!file.type.startsWith("image/")) {
          throw new Error("Only image files are allowed.");
        }

        const result = await uploadImage(file);
        uploadedImages.push(result);
      }

      onChange([...images, ...uploadedImages]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const handleRemove = (publicId: string) => {
    onChange(images.filter((image) => image.publicId !== publicId));
  };

  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-gray-600">
        Product Images ({images.length}/{MAX_IMAGES})
      </label>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {images.map((image) => (
          <div
            key={image.publicId}
            className="group relative aspect-square overflow-hidden rounded-lg border"
          >
            <img
              src={image.url}
              alt="Product"
              className="h-full w-full object-cover"
            />

            <button
              type="button"
              onClick={() => handleRemove(image.publicId)}
              disabled={uploading}
              className="absolute right-1 top-1 rounded-full bg-red-500 p-1 text-white hover:bg-red-600 disabled:opacity-50"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-gray-300 bg-gray-50 text-gray-500 transition hover:border-blue-400 hover:bg-blue-50 disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 size={22} className="animate-spin" />
            ) : (
              <ImagePlus size={22} />
            )}

            <span className="text-[11px]">
              {uploading ? "Uploading..." : "Add Image"}
            </span>
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleUpload}
        className="hidden"
      />

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}
    </div>
  );
}
