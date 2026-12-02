const BASE_URL = "https://swagly.in/api";

export const getHomeData = async () => {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    console.log("Fetching Swagly home API...");

    const response = await fetch(`${BASE_URL}/`, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
      },
    });

    console.log("Home API status:", response.status);

    if (!response.ok) {
      throw new Error(`Home API failed with status ${response.status}`);
    }

    const data = await response.json();

    console.log("Home API response:", data);

    return data;
  } catch (error) {
    console.error("Swagly API Error:", error);

    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Swagly API timed out after 15 seconds");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

export const getProductDetails = async (slug: string) => {
  const response = await fetch(`${BASE_URL}/product/${slug}`);

  if (!response.ok) {
    throw new Error("Failed to fetch product details");
  }

  return response.json();
};

export const getCategoryProducts = async (
  id: string,
  page: number = 1,
  limit: number = 10,
) => {
  const response = await fetch(
    `${BASE_URL}/category/${id}?page=${page}&limit=${limit}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch category products");
  }

  return response.json();
};
