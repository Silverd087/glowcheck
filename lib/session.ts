import * as FileSystem from "expo-file-system/legacy";

// Transient, in-memory only: the latest scan photo lives in the app's private
// cache for the current session so the result card can show it. It is never
// written to persistent storage or uploaded, and is deleted on the next scan.
let latestPhotoUri: string | null = null;

export function setLatestPhoto(uri: string | null) {
  if (latestPhotoUri && latestPhotoUri !== uri) {
    FileSystem.deleteAsync(latestPhotoUri, { idempotent: true }).catch(() => {});
  }
  latestPhotoUri = uri;
}

export function getLatestPhoto(): string | null {
  return latestPhotoUri;
}
