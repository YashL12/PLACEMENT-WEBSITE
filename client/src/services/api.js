const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// ── Client-side In-Memory Cache (makes navigation instant) ─────────────────────
const clientCache = new Map();
const inFlightRequests = new Map();
const DEFAULT_TTL_MS = 3 * 60 * 1000; // 3 minutes

function getCached(key) {
  const item = clientCache.get(key);
  if (!item) return null;
  if (Date.now() > item.expiresAt) {
    clientCache.delete(key);
    return null;
  }
  return item.data;
}

function setCached(key, data, ttlMs = DEFAULT_TTL_MS) {
  if (clientCache.size > 250) {
    const oldest = clientCache.keys().next().value;
    if (oldest) clientCache.delete(oldest);
  }
  clientCache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

function deduplicatedFetch(key, fetcher) {
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }
  const promise = (async () => {
    try {
      return await fetcher();
    } finally {
      inFlightRequests.delete(key);
    }
  })();
  inFlightRequests.set(key, promise);
  return promise;
}

export function clearClientCache(prefix = null) {
  if (!prefix) {
    clientCache.clear();
  } else {
    for (const key of clientCache.keys()) {
      if (key.startsWith(prefix)) {
        clientCache.delete(key);
      }
    }
  }
}

function getAuthHeaders() {
  const token =
    localStorage.getItem('placement_auth_token') ||
    localStorage.getItem('placement_admin_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function handleResponse(response) {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (
      response.status === 401 &&
      typeof window !== 'undefined' &&
      !String(response.url || '').includes('/auth/login') &&
      !String(response.url || '').includes('/admin/login')
    ) {
      window.dispatchEvent(new Event('auth:expired'));
    }
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const err = new Error(errorMsg);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const mergedHeaders = {
      ...getAuthHeaders(),
      ...(options.headers || {}),
    };
    const res = await fetch(url, {
      ...options,
      headers: mergedHeaders,
      signal: controller.signal,
    });
    return res;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('Network request timed out. Please check your internet connection.');
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  clearCache: clearClientCache,

  // ─── Public APIs ────────────────────────────────────────────────────────────
  async getCompanies(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.year) query.append('year', params.year);
    if (params.sort) query.append('sort', params.sort);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.includeUnpublished) query.append('includeUnpublished', 'true');

    const cacheKey = `companies:${query.toString()}`;
    if (!params.includeUnpublished) {
      const cached = getCached(cacheKey);
      if (cached) return cached;
    }

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/companies?${query.toString()}`);
      const data = await handleResponse(res);
      if (!params.includeUnpublished) {
        setCached(cacheKey, data, 60 * 1000);
      }
      return data;
    });
  },

  async getPublicStats() {
    const cacheKey = 'stats:summary';
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/companies/stats/summary`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 2 * 60 * 1000);
      return data;
    });
  },

  async getCompanyById(id, includeUnpublished = false) {
    const cacheKey = `company:${id}:${includeUnpublished}`;
    if (!includeUnpublished) {
      const cached = getCached(cacheKey);
      if (cached) return cached;
    }

    return deduplicatedFetch(cacheKey, async () => {
      const query = includeUnpublished ? '?includeUnpublished=true' : '';
      const res = await fetchWithTimeout(`${API_BASE_URL}/companies/${id}${query}`, {
        headers: { ...getAuthHeaders() },
      });
      const data = await handleResponse(res);
      if (!includeUnpublished) {
        setCached(cacheKey, data, 2 * 60 * 1000);
      }
      return data;
    });
  },

  async getExperiences(params = {}) {
    const query = new URLSearchParams(params).toString();
    const cacheKey = `experiences:${query}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/experiences?${query}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 60 * 1000);
      return data;
    });
  },

  async getExperienceById(id) {
    const cacheKey = `experience:${id}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/experiences/${id}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 60 * 1000);
      return data;
    });
  },

  // ─── Admin Authentication & Credentials ─────────────────────────────────────
  async adminLogin(email, password) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  async getAdminProfile() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/me`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async updateAdminCredentials(payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/credentials`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  // ─── Admin Dashboard & Review Queue ─────────────────────────────────────────
  async getAdminStats() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/stats`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getReviewQueue() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/review-queue`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async resolveReview(payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/resolve-review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async getImportReports() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/import-reports`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  // ─── Admin CRUD for Companies ───────────────────────────────────────────────
  async createCompany(data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/companies`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async updateCompany(id, data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/companies/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteCompany(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/companies/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  async uploadCompanyLogo(arg1, arg2) {
    let file = arg1;
    let companyId = null;

    if (arg1 instanceof File || arg1 instanceof Blob || (arg1 && typeof arg1 === 'object' && arg1.name)) {
      file = arg1;
      companyId = typeof arg2 === 'string' ? arg2 : null;
    } else if (typeof arg1 === 'string') {
      companyId = arg1;
      file = arg2;
    }

    const formData = new FormData();
    formData.append('logo', file);
    const endpoint = companyId
      ? `${API_BASE_URL}/companies/${companyId}/logo`
      : `${API_BASE_URL}/companies/upload-logo`;

    const res = await fetchWithTimeout(endpoint, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
      body: formData,
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Admin CRUD for Experiences ─────────────────────────────────────────────
  async createExperience(data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/experiences`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async updateExperience(id, data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/experiences/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteExperience(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/experiences/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Admin CRUD for Rounds ──────────────────────────────────────────────────
  async updateRound(id, data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/rounds/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteRound(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/rounds/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Admin CRUD for Questions ───────────────────────────────────────────────
  async updateQuestion(id, data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/questions/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteQuestion(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/questions/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Learning Materials API ─────────────────────────────────────────────────
  async getLearningMaterials(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.category) query.append('category', params.category);
    if (params.company) query.append('company', params.company);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.includeUnpublished) query.append('includeUnpublished', 'true');

    const cacheKey = `materials:${query.toString()}`;
    if (!params.includeUnpublished) {
      const cached = getCached(cacheKey);
      if (cached) return cached;
    }

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/learning-materials?${query.toString()}`);
      const data = await handleResponse(res);
      if (!params.includeUnpublished) {
        setCached(cacheKey, data, 90 * 1000);
      }
      return data;
    });
  },

  async getLearningMaterialById(id) {
    const cacheKey = `material:${id}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/learning-materials/${id}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 90 * 1000);
      return data;
    });
  },

  async createLearningMaterial(formData) {
    const isFormData = typeof FormData !== 'undefined' && formData instanceof FormData;
    const headers = { ...getAuthHeaders() };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetchWithTimeout(`${API_BASE_URL}/learning-materials`, {
      method: 'POST',
      headers,
      body: isFormData ? formData : JSON.stringify(formData),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async updateLearningMaterial(id, formData) {
    const isFormData = typeof FormData !== 'undefined' && formData instanceof FormData;
    const headers = { ...getAuthHeaders() };
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }

    const res = await fetchWithTimeout(`${API_BASE_URL}/learning-materials/${id}`, {
      method: 'PUT',
      headers,
      body: isFormData ? formData : JSON.stringify(formData),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteLearningMaterial(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/learning-materials/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Alumni Directory API ───────────────────────────────────────────────────
  async getAlumni(params = {}) {
    const query = new URLSearchParams();
    if (params.search) query.append('search', params.search);
    if (params.company) query.append('company', params.company);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.includeUnpublished) query.append('includeUnpublished', 'true');

    const cacheKey = `alumni:${query.toString()}`;
    if (!params.includeUnpublished) {
      const cached = getCached(cacheKey);
      if (cached) return cached;
    }

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/alumni?${query.toString()}`);
      const data = await handleResponse(res);
      if (!params.includeUnpublished) {
        setCached(cacheKey, data, 90 * 1000);
      }
      return data;
    });
  },

  async getAlumniById(id) {
    const cacheKey = `alumnus:${id}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/alumni/${id}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 90 * 1000);
      return data;
    });
  },

  async createAlumni(data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alumni`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async updateAlumni(id, data) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alumni/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(data),
    });
    clearClientCache();
    return handleResponse(res);
  },

  async deleteAlumni(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alumni/${id}`, {
      method: 'DELETE',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  async toggleFeaturedAlumni(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/alumni/${id}/featured`, {
      method: 'PATCH',
      headers: { ...getAuthHeaders() },
    });
    clearClientCache();
    return handleResponse(res);
  },

  // ─── Coding Practice APIs ─────────────────────────────────────────────────
  async getCodingMeta() {
    const cacheKey = 'coding:meta';
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/coding-questions/meta`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 5 * 60 * 1000);
      return data;
    });
  },

  async getCodingStats() {
    const cacheKey = 'coding:stats';
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/coding-questions/stats`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 5 * 60 * 1000);
      return data;
    });
  },

  async getCodingQuestions(params = {}) {
    const query = new URLSearchParams();
    if (params.category && params.category !== 'All') query.append('category', params.category);
    if (params.topic && params.topic !== 'All') query.append('topic', params.topic);
    if (params.difficulty && params.difficulty !== 'All') query.append('difficulty', params.difficulty);
    if (params.company && params.company !== 'All') query.append('company', params.company);
    if (params.platform && params.platform !== 'All') query.append('platform', params.platform);
    if (params.hasSolution) query.append('hasSolution', params.hasSolution);
    if (params.search) query.append('search', params.search);
    if (params.sort) query.append('sort', params.sort);
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.difficultyOrder) query.append('sort', params.difficultyOrder === 'desc' ? 'difficulty-desc' : 'difficulty-asc');

    const cacheKey = `coding:${query.toString()}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/coding-questions?${query.toString()}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 2 * 60 * 1000);
      return data;
    });
  },

  async getCodingQuestionBySlug(slug) {
    const cacheKey = `coding:slug:${slug}`;
    const cached = getCached(cacheKey);
    if (cached) return cached;

    return deduplicatedFetch(cacheKey, async () => {
      const res = await fetchWithTimeout(`${API_BASE_URL}/coding-questions/${encodeURIComponent(slug)}`);
      const data = await handleResponse(res);
      setCached(cacheKey, data, 5 * 60 * 1000);
      return data;
    });
  },

  async getCodingQuestionsBySlugList(slugs) {
    const results = await Promise.allSettled(
      slugs.map((slug) =>
        fetchWithTimeout(`${API_BASE_URL}/coding-questions/${encodeURIComponent(slug)}`).then(handleResponse)
      )
    );
    return results
      .filter((r) => r.status === 'fulfilled' && r.value?.success)
      .map((r) => r.value.data);
  },

  async getCodingQuestionSolution(slug, lang) {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/coding-questions/${encodeURIComponent(slug)}/solution?lang=${encodeURIComponent(lang)}`
    );
    return handleResponse(res);
  },

  async executeCode(slug, lang, code) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug, lang, code }),
    });
    return handleResponse(res);
  },

  // ─── Analytics APIs (Admin Protected) ──────────────────────────────────────
  async getAnalyticsOverview(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/dashboard?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsTrends(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/trends?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsPages(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/pages?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsDevices(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/devices?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsGeo(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/geo?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsSources(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/sources?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsSearches(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/searches?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsEngagement(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/engagement?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsJourneys(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/journeys?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsRealtime() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/realtime`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsVisitors(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/visitors?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsVisitorDetails(visitorId) {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/analytics/visitors/${encodeURIComponent(visitorId)}`,
      {
        headers: { ...getAuthHeaders() },
      }
    );
    return handleResponse(res);
  },

  async downloadAnalyticsCsv(range = '30d', type = 'sessions') {
    const res = await fetchWithTimeout(
      `${API_BASE_URL}/analytics/export?range=${encodeURIComponent(range)}&type=${encodeURIComponent(type)}`,
      {
        headers: { ...getAuthHeaders() },
      }
    );
    if (!res.ok) throw new Error('Failed to download CSV');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gecr-analytics-${type}-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  },

  // ─── Unified Authentication & User Management APIs ──────────────────────────
  async login(loginId, password) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ loginId, password }),
    });
    return handleResponse(res);
  },

  async getAuthProfile() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/auth/me`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async changePassword(currentPassword, newPassword, confirmPassword) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
    });
    return handleResponse(res);
  },

  async logoutRequest() {
    const res = await fetchWithTimeout(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getUsers(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async createUser(payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async updateUser(id, payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async toggleUserStatus(id, isActive) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users/${id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ isActive }),
    });
    return handleResponse(res);
  },

  async resetUserPassword(id, payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users/${id}/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  async getUserActivity(id) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/admin/users/${id}/activity`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async getAnalyticsUserActivity(params = {}) {
    const query = new URLSearchParams(params).toString();
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/user-activity?${query}`, {
      headers: { ...getAuthHeaders() },
    });
    return handleResponse(res);
  },

  async purgeAnalyticsData(payload) {
    const res = await fetchWithTimeout(`${API_BASE_URL}/analytics/purge`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });
    return handleResponse(res);
  },
};
