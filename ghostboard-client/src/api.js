const API_BASE = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
const API = `${API_BASE}/confessions`;

// One random id per browser. It is how the server knows which notes and votes
// are yours; nothing else about you is stored.
export function getGhostId() {
  let id = localStorage.getItem("ghostId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("ghostId", id);
  }
  return id;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(path, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: {
        "X-Ghost-Id": getGhostId(),
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify({ ...body, ghostId: getGhostId() }) : undefined,
    });
  } catch {
    throw new ApiError("Can't reach the board. Check that the server is running.", 0);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error ?? `Request failed (${res.status})`, res.status);
  }
  return data;
}

export function getFeed({ page = 1, limit = 12, sort = "hot", mood } = {}) {
  const params = new URLSearchParams({ page, limit, sort });
  if (mood) params.set("mood", mood);
  return request(`/feed?${params}`);
}

export const getStats = () => request("/stats");
export const getConfession = (id) => request(`/${id}`);
export const postConfession = (data) => request("", { method: "POST", body: data });
export const deleteConfession = (id) => request(`/${id}`, { method: "DELETE" });
export const vote = (id, value) => request(`/${id}/vote`, { method: "POST", body: { value } });
export const report = (id) => request(`/${id}/report`, { method: "POST", body: {} });
export const getReplies = (id) => request(`/${id}/replies`);
export const postReply = (id, body) => request(`/${id}/replies`, { method: "POST", body: { body } });
