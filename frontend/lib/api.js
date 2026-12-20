const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function fetchSources() {
  const res = await fetch(`${API_URL}/sources`);
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to load sources');
  }

  return data.sources;
}

export async function ingestSource({ sourceType, content, title }) {
  const res = await fetch(`${API_URL}/sources/ingest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sourceType, content, title }),
  });
  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to ingest source');
  }
  return data.data;
}

export async function uploadPdf(file) {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_URL}/sources/upload-pdf`, {
    method: 'POST',
    body: formData,
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to upload PDF');
  }
  return data.data;
}

export async function deleteSourceById(sourceId) {
  const res = await fetch(`${API_URL}/sources/${sourceId}`, {
    method: 'DELETE',
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to delete source');
  }
  return data;
}

export async function askQuestion({ question, sourceIds = [] }) {
  const res = await fetch(`${API_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, sourceIds }),
  });

  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || 'Failed to get answer');
  }
  return data;
}
