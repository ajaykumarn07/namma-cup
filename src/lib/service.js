// Every operation uses the original server. Only the cart stays on the device.
// This flag describes the hosted database, not a different data provider.
export let isPreview = false;
export async function request(path, method = "GET", body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body ? { "Content-Type": "application/json" } : {},
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new Error("The café is temporarily offline. Please try again.");
  }
  if (!res.headers.get("content-type")?.includes("application/json"))
    throw new Error("The café server is unavailable. Please try again.");
  isPreview = res.headers.get("x-namma-storage") === "temporary";
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error || "Your request could not be completed.");
  return data;
}
export const service = {
  async menu() {
    return (await request("/products")).products;
  },
  config() {
    return request("/config");
  },
  async me() {
    return (await request("/auth/me")).user;
  },
  async register(name, email, password) {
    return (await request("/auth/register", "POST", { name, email, password }))
      .user;
  },
  async login(email, password) {
    return (await request("/auth/login", "POST", { email, password })).user;
  },
  async logout() {
    await request("/auth/logout", "POST");
  },
  async changePassword(currentPassword, newPassword) {
    await request("/auth/change-password", "POST", {
      currentPassword,
      newPassword,
    });
  },
  async placeOrder(input) {
    return (await request("/orders", "POST", input)).order;
  },
  async orders() {
    return (await request("/orders")).orders;
  },
  async order(id) {
    return (await request(`/orders/${id}`)).order;
  },
  async cancel(id) {
    return (await request(`/orders/${id}/cancel`, "POST")).order;
  },
};
