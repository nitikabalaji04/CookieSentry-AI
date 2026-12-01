const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8000";

async function request(endpoint, method = "GET", data = null) {
  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
    },
  };

  if (data !== null) {
    options.body = JSON.stringify(data);
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    options
  );

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json();
}

export function checkHealth() {
  return request("/health");
}

export function analyzeCookies(cookies) {
  return request("/api/cookies/analyze", "POST", {
    cookies,
  });
}

export function analyzeSessions(events) {
  return request("/api/sessions/analyze", "POST", {
    events,
  });
}

export function runInvestigation(cookies, events) {
  return request("/api/investigation/analyze", "POST", {
    cookies,
    events,
  });
}