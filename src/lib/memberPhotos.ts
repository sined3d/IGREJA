import { auth } from './firebase';

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SUPABASE_PUBLISHABLE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';
const BUCKET = 'fotos-carteirinhas';
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

function ensureConfigured() {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error('O armazenamento de fotos ainda não foi configurado. A secretaria precisa preencher as variáveis do Supabase no ambiente do aplicativo.');
  }
}

async function authHeaders(): Promise<Record<string, string>> {
  ensureConfigured();
  const currentUser = auth.currentUser;
  if (!currentUser) throw new Error('Entre na sua conta antes de enviar uma foto.');
  const token = await currentUser.getIdToken();
  return {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token}`,
  };
}

function encodeObjectPath(path: string) {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function compressImage(file: File): Promise<Blob> {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Escolha uma imagem JPG, PNG ou WEBP.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('A imagem original deve ter no máximo 12 MB.');
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = imageUrl;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Não foi possível abrir essa imagem.'));
    });

    const maxSide = 900;
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar a imagem neste navegador.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.86, 0.78, 0.68, 0.58]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (blob && blob.size <= MAX_UPLOAD_BYTES) return blob;
    }
    throw new Error('Não foi possível reduzir a foto para menos de 2 MB. Escolha outra imagem.');
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

export async function uploadMemberPhoto(file: File, uid: string): Promise<string> {
  const blob = await compressImage(file);
  const path = `${uid}/${Date.now()}.jpg`;
  const headers = await authHeaders();
  headers['Content-Type'] = 'image/jpeg';
  headers['x-upsert'] = 'false';

  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${encodeObjectPath(path)}`, {
    method: 'POST',
    headers,
    body: blob,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || 'Não foi possível enviar a foto. Verifique a integração e as permissões do Supabase.');
  }
  return path;
}

export async function getMemberPhotoSignedUrl(path: string): Promise<string> {
  const headers = await authHeaders();
  headers['Content-Type'] = 'application/json';
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}/${encodeObjectPath(path)}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ expiresIn: 60 * 60 * 24 }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || 'Não foi possível carregar a foto da carteirinha.');
  }
  const result = (await response.json()) as { signedURL?: string };
  if (!result.signedURL) throw new Error('O Supabase não retornou o endereço temporário da foto.');
  return result.signedURL.startsWith('http') ? result.signedURL : `${SUPABASE_URL}/storage/v1${result.signedURL}`;
}

export async function deleteMemberPhoto(path: string): Promise<void> {
  const headers = await authHeaders();
  headers['Content-Type'] = 'application/json';
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}`, {
    method: 'DELETE',
    headers,
    body: JSON.stringify({ prefixes: [path] }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || 'Não foi possível remover a foto antiga.');
  }
}

export function isStoredMemberPhoto(value: string): boolean {
  return Boolean(value) && !/^https?:\/\//i.test(value);
}
