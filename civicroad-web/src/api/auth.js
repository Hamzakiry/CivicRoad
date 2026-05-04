import apiClient from "./client";

export async function loginUser(credentials) {
  try {
    const response = await apiClient.post("/auth/login", {
      email: credentials.email?.trim().toLowerCase(),
      password: credentials.password,
    });

    const data = response.data;

    return {
      id: data.id,
      email: data.email,
      role: data.role || "admin",
      municipality: data.municipality || null,
      first_name: data.first_name || "",
      last_name: data.last_name || "",
      bio: data.bio || "",
      profile_image_url: data.profile_image_url || null,
      push_token: data.push_token || null,
    };
  } catch (error) {
    console.error("Erreur loginUser :", error);
    throw error;
  }
}