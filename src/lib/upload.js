import { base44 } from "@/api/base44Client";

export function dataUrlToFile(dataUrl, filename) {
  const [meta, data] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(meta)?.[1] || "image/png";
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new File([bytes], filename, { type: mime });
}

// Drawings are stored privately; the database keeps the file_uri reference only.
export async function uploadPrivateImage(dataUrl, filename) {
  const file = dataUrlToFile(dataUrl, filename);
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}

export async function uploadPrivateFile(file) {
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}