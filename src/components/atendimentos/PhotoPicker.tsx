import { useRef, type ChangeEvent } from "react";
import { CameraIcon } from "../ui/icons";
import "./PhotoPicker.css";

interface PhotoPickerProps {
  photos: string[];
  onChange: (photos: string[]) => void;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function PhotoPicker({ photos, onChange }: PhotoPickerProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;
    const dataUrls = await Promise.all(files.map(readAsDataUrl));
    onChange([...photos, ...dataUrls]);
    event.target.value = "";
  }

  function removePhoto(index: number) {
    onChange(photos.filter((_, i) => i !== index));
  }

  return (
    <div className="photo-picker">
      {photos.length > 0 && (
        <div className="photo-picker__grid">
          {photos.map((photo, index) => (
            <div className="photo-picker__thumb" key={index}>
              <img src={photo} alt={`Foto do veículo ${index + 1}`} />
              <button
                type="button"
                className="photo-picker__remove"
                onClick={() => removePhoto(index)}
                aria-label="Remover foto"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="photo-picker__actions">
        <label className="photo-picker__add">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFiles}
          />
          <CameraIcon /> Tirar foto
        </label>
        <label className="photo-picker__add">
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFiles}
          />
          + Escolher da galeria
        </label>
      </div>
    </div>
  );
}
