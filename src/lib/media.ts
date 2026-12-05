/** Opens the camera and microphone, with a message fit for the user when that is not possible. */
export async function getMedia(): Promise<MediaStream> {
  // Browsers hide mediaDevices on pages that are neither HTTPS nor localhost
  if (!navigator.mediaDevices) {
    throw new Error('Video calls need HTTPS or localhost.');
  }
  try {
    return await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  } catch {
    throw new Error(
      'Could not access your camera and microphone. Please allow them in your browser settings.'
    );
  }
}

export function stopStream(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}
