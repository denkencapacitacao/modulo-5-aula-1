const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  if (response.status === 204) {
    return { status: response.status, data: null };
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message = typeof data === 'object' && data?.message
      ? data.message
      : `Erro HTTP ${response.status}`;

    const error = new Error(message);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return { status: response.status, data };
}

export const api = {
  baseUrl: API_URL,

  async health() {
    return request('/health');
  },

  async listTestResults() {
    return request('/api/test-results');
  },

  async createTestResult(payload) {
    return request('/api/test-results', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  async updateStatus(id, status) {
    return request(`/api/test-results/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status })
    });
  },

  async remove(id) {
    return request(`/api/test-results/${id}`, {
      method: 'DELETE'
    });
  }
};
