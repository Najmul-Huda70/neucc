"use client";

import { PenTool } from "lucide-react";
import ImageCropTab from "./ImageCropTab";

interface SignatureTabProps {
  currentSignature?: string | null;
  onUpdateSuccess: () => void;
  onError: (msg: string) => void;
}

export default function SignatureTab({ currentSignature, onUpdateSuccess, onError }: SignatureTabProps) {
  return (
    <ImageCropTab
      title="Digital Signature"
      description="Upload your scanned official signature with a standard 3:1 aspect ratio for document pads."
      currentImage={currentSignature}
      maxSizeMB={3}
      aspect={3 / 1}
      cropShape="rect"
      fieldName="signature"
      onUpdateSuccess={onUpdateSuccess}
      onError={onError}
      icon={<PenTool className="w-4 h-4 text-teal-600" />}
    />
  );
}