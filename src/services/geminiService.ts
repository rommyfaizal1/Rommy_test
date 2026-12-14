export async function editImage(
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string | null> {
  const response = await fetch('/api/edit-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      base64Image,
      mimeType,
      prompt,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'An error occurred while processing the image. Please try again.');
  }

  return data.imageUrl ?? null;
}
