"use client";

import ImageCropTab from "./ImageCropTab";

interface ProfilePhotoTabProps {
  currentImage?: string | null;
  onUpdateSuccess: () => void;
  onError: (msg: string) => void;
}

export default function ProfilePhotoTab({ currentImage, onUpdateSuccess, onError }: ProfilePhotoTabProps) {
  return (
    <ImageCropTab
      title="Personal Photo"
      description="This photo is your identity across the platform."
      currentImage={currentImage}
      maxSizeMB={5}
      aspect={1}
      cropShape="round"
      fieldName="image"
      onUpdateSuccess={onUpdateSuccess}
      onError={onError}
    />
  );
}