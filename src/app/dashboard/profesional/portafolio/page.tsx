"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import Image from "next/image";
import { Upload, Trash2, ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/cloudinary";

interface Photo {
  id: string;
  url: string;
  caption: string | null;
}

export default function PortfolioPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback((accepted: File[]) => {
    const file = accepted[0];
    if (!file) return;
    setPendingFile(file);
    setPreview(URL.createObjectURL(file));
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: Object.fromEntries(ALLOWED_IMAGE_TYPES.map((t) => [t, []])),
    maxSize: MAX_IMAGE_SIZE,
    maxFiles: 1,
    onDropRejected: () => setError("Archivo inválido. Usa JPG, PNG o WEBP (máx. 8 MB)."),
  });

  async function handleUpload() {
    if (!pendingFile) return;
    setUploading(true);
    setError(null);

    const form = new FormData();
    form.append("file", pendingFile);
    form.append("type", "portfolio");
    if (caption) form.append("caption", caption);

    const res = await fetch("/api/upload", { method: "POST", body: form });
    setUploading(false);

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Error al subir la imagen.");
      return;
    }
    const data = await res.json();
    setPhotos((prev) => [...prev, { id: data.id, url: data.url, caption: caption || null }]);
    setPendingFile(null);
    setPreview(null);
    setCaption("");
  }

  async function handleDelete(photoId: string) {
    const res = await fetch(`/api/upload/${photoId}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mi portafolio</h1>
      <p className="text-gray-500 text-sm">
        Sube fotos de tus trabajos para atraer más clientes. Máximo 20 fotos.
      </p>

      {/* Upload area */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-indigo-600" />
            Subir foto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {preview ? (
            <div className="relative rounded-xl overflow-hidden max-h-64 bg-gray-100">
              <Image src={preview} alt="Vista previa" width={600} height={400} className="object-cover w-full" />
              <button
                onClick={() => { setPendingFile(null); setPreview(null); }}
                className="absolute top-2 right-2 bg-white rounded-full p-1 shadow hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 text-red-500" />
              </button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                isDragActive ? "border-indigo-500 bg-indigo-50" : "border-gray-300 hover:border-indigo-400"
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600">
                Arrastra una foto aquí o{" "}
                <span className="text-indigo-600 font-medium">haz clic para seleccionar</span>
              </p>
              <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP — máx. 8 MB</p>
            </div>
          )}

          {pendingFile && (
            <>
              <Input
                label="Descripción (opcional)"
                placeholder="Ej: Reparación de cañería en baño, Santiago"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}
              <Button onClick={handleUpload} loading={uploading} className="w-full">
                {uploading ? "Subiendo..." : "Subir foto"}
              </Button>
            </>
          )}

          {error && !pendingFile && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </CardContent>
      </Card>

      {/* Photo grid */}
      {photos.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {photos.map((photo) => (
            <div key={photo.id} className="group relative aspect-square rounded-xl overflow-hidden bg-gray-100">
              <Image
                src={photo.url}
                alt={photo.caption ?? "Foto de trabajo"}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 50vw, 33vw"
              />
              {photo.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-xs p-2 leading-tight">
                  {photo.caption}
                </div>
              )}
              <button
                onClick={() => handleDelete(photo.id)}
                className="absolute top-2 right-2 bg-white/90 rounded-full p-1.5 shadow opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="h-3.5 w-3.5 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}

      {photos.length === 0 && !pendingFile && (
        <div className="text-center py-12 text-gray-400">
          <ImagePlus className="h-12 w-12 mx-auto mb-2 opacity-30" />
          <p className="text-sm">Aún no has subido fotos a tu portafolio.</p>
        </div>
      )}
    </div>
  );
}
