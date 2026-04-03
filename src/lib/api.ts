const API_BASE = "https://api.almostcrackd.ai";

export async function testHumorFlavor(file: File, flavorId: string, token: string) {
  // Step 1: Generate Presigned URL
  const { presignedUrl, cdnUrl } = await fetch(`${API_BASE}/pipeline/generate-presigned-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ contentType: file.type }),
  }).then((res) => res.json());

  // Step 2: Upload Image Bytes
  await fetch(presignedUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  // Step 3: Register Image URL
  const { imageId } = await fetch(`${API_BASE}/pipeline/upload-image-from-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ imageUrl: cdnUrl, isCommonUse: false }),
  }).then((res) => res.json());

  // Step 4: Generate Captions
  const captions = await fetch(`${API_BASE}/pipeline/generate-captions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ imageId, humorFlavorId: flavorId }),
  }).then((res) => res.json());

  return captions;
}

export async function generateCaptionsForImage(imageId: string, flavorId: string, token: string) {
  const captions = await fetch(`${API_BASE}/pipeline/generate-captions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ imageId, humorFlavorId: flavorId }),
  }).then((res) => res.json());

  return captions;
}
