const BASE = "http://localhost:8080/api";

const getToken = () => localStorage.getItem("token");
const getUserId = () => localStorage.getItem("userId");

const headers = (isJson = true) => {
  const h = {
    Authorization: `Bearer ${getToken()}`,
  };

  if (isJson) {
    h["Content-Type"] = "application/json";
  }

  return h;
};

const request = async (url, options = {}) => {
  const res = await fetch(url, options);

  let data;
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    throw {
      status: res.status,
      message: data.message || "Something went wrong",
      data,
    };
  }

  return data;
};

// =============================================
// AUTH API
// =============================================
export const authAPI = {
  login: (email, password) =>
    request(`${BASE}/auth/login`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ email, password }),
    }),

  register: (name, email, password) =>
    request(`${BASE}/auth/register`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ name, email, password }),
    }),
};

// =============================================
// EXPENSE API
// =============================================
export const expenseAPI = {
  // GET ALL USER EXPENSES
  getByUser: () =>
    request(`${BASE}/expenses/${getUserId()}`, {
      headers: headers(),
    }),

  // GET TODAY EXPENSES (or by date range)
  getToday: (startDate = null, endDate = null) => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate); // format: "2025-05-12"
    if (endDate) params.append("endDate", endDate);

    const query = params.toString() ? `?${params.toString()}` : "";

    return request(`${BASE}/expenses/${getUserId()}/today${query}`, {
      headers: headers(),
    });
  },
  //get by this month
  getThisMonth: () =>
    request(`${BASE}/expenses/${getUserId()}/this-month`, {
      headers: headers(),
    }),

  // get Expenses by date range
  getByDateRange: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append("startDate", startDate); // format: "2025-05-12"
    if (endDate) params.append("endDate", endDate);

    const query = params.toString() ? `?${params.toString()}` : "";

    return request(`${BASE}/expenses/${getUserId()}/date-range${query}`, {
      headers: headers(),
    });
  },
  // CREATE EXPENSE
  create: (data) =>
    request(`${BASE}/expenses`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        userId: getUserId(),
        ...data,
      }),
    }),

  // UPDATE EXPENSE
  update: (id, data) =>
    request(`${BASE}/expenses/${id}`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify(data),
    }),

  // DELETE EXPENSE
  delete: (id) =>
    request(`${BASE}/expenses/${id}`, {
      method: "DELETE",
      headers: headers(),
    }),
};
// =============================================
// IMAGE API
// =============================================
export const imageAPI = {
  upload: (expenseId, file) => {
    const form = new FormData();
    form.append("file", file);

    return request(`${BASE}/expenses/${expenseId}/images`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getToken()}`, // ❗ no Content-Type for FormData
      },
      body: form,
    });
  },

  getByExpense: (expenseId) =>
    request(`${BASE}/expenses/${expenseId}/images`, {
      headers: headers(),
    }),

  delete: (expenseId, imageId) =>
    request(`${BASE}/expenses/${expenseId}/images/${imageId}`, {
      method: "DELETE",
      headers: headers(),
    }),
};

// =============================================
// CATEGORY API
// =============================================
export const categoryAPI = {
  getByUser: () =>
    request(`${BASE}/categories/user/${getUserId()}`, {
      headers: headers(),
    }),

  getAll: () =>
    request(`${BASE}/categories`, {
      headers: headers(),
    }),

  create: (data) =>
    request(`${BASE}/categories`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({
        userId: getUserId(),
        ...data,
      }),
    }),
  delete: (id) =>
    request(`${BASE}/categories/${id}`, {
      method: "DELETE",
      headers: headers(),
    }),
};
