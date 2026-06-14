import api from "./api";

// Use a safe cast for import.meta to avoid TypeScript error: Property 'env' does not exist on type 'ImportMeta'
export const URL_ENDPOINT: string | undefined = (import.meta as any).env
  ? (import.meta as any).env.VITE_IMAGEKIT_URL_ENDPOINT
  : (import.meta as any).VITE_IMAGEKIT_URL_ENDPOINT;

export async function uploadImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", "/crops");

  const response = await api.post<{ data: { url: string } }>(
    "/upload/image",
    formData,
  );

  return response.data.url;
}
