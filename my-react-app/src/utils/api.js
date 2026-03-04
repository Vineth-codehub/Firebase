import { auth } from "../Config/firebase-config";

// Helper: get current user's Firebase ID token
export async function getIdToken() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not logged in");
  // pass `true` to force-refresh: user.getIdToken(true)
  return await user.getIdToken();
}

// Wrapper around fetch that attaches Authorization header
export async function authFetch(url, options = {}) {
  const token = await getIdToken();
  const headers = Object.assign({}, options.headers || {}, {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  });

  const opts = Object.assign({}, options, { headers });
  return fetch(url, opts);
}

// Axios interceptor helper (requires axios installed)
export function setupAxiosAuth(axiosInstance) {
  axiosInstance.interceptors.request.use(
    async (config) => {
      try {
        const token = await getIdToken();
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      } catch (e) {
        // not logged in — continue without auth header
      }
      return config;
    },
    (error) => Promise.reject(error)
  );
}
