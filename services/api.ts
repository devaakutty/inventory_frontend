const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const apiRequest = async (
  endpoint: string,
  method: string = "GET",
  body?: any
) => {
  try {
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("token")
        : null;

    // 🔥 DEBUG (VERY IMPORTANT)
    console.log("🔥 API CALL:", endpoint);
    console.log("🔥 TOKEN:", token);

    const baseUrl = API_URL.endsWith("/")
      ? API_URL.slice(0, -1)
      : API_URL;

    const path = endpoint.startsWith("/")
      ? endpoint
      : `/${endpoint}`;

    const fullUrl = `${baseUrl}${path}`;

    const headers: any = {
      "Content-Type": "application/json",
    };

    // ✅ ONLY ADD HEADER IF TOKEN EXISTS
    if (token && token !== "undefined" && token !== "null") {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const res = await fetch(fullUrl, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });

    const contentType = res.headers.get("content-type");

    if (!contentType || !contentType.includes("application/json")) {
      return {
        success: false,
        message:
          "System Error: Server did not return JSON. Check Backend.",
      };
    }

    const data = await res.json();

    // 🔥 HANDLE UNAUTHORIZED
    const PUBLIC_ENDPOINTS = ["/plans", "/auth/login", "/auth/register"];

    // if (res.status === 401 && !PUBLIC_ENDPOINTS.includes(path)) {
    //   console.log("❌ Unauthorized - removing token");

    //   if (typeof window !== "undefined") {
    //     localStorage.removeItem("token");
    //     window.location.href = "/login";
    //   }

    //   return {
    //     success: false,
    //     message: "Session Expired. Please Re-authorize.",
    //   };
    // }
    if (res.status === 401) {
  console.log("❌ Unauthorized API call");

  return {
    success: false,
    message: "Unauthorized",
  };
}

    if (!res.ok) {
      console.log("❌ API ERROR:", data);

      return {
        success: false,
        message: data.message || `Protocol Error: ${res.status}`,
      };
    }

    return data;
  } catch (error) {
    console.error("🔥 FETCH ERROR:", error);

    return {
      success: false,
      message:
        "Gateway Timeout: Cannot connect to Backend Node.",
    };
  }
};