
async function verifyAdmin(request) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return { error: "Silakan login kembali.", status: 401 };
  }

  try {
    const { authClient, adminClient } = getClients();

    const { data: userData, error: authError } =
      await authClient.auth.getUser(token);

    if (authError || !userData?.user) {
      console.error("Recruitment auth verification failed:", {
        message: authError?.message,
      });

      return { error: "Sesi login tidak valid.", status: 401 };
    }

    const userId = userData.user.id;

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, email, role")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      console.error("Recruitment profile query failed:", {
        message: profileError.message,
        code: profileError.code,
        details: profileError.details,
        hint: profileError.hint,
      });

      return {
        error: "Gagal memverifikasi profil admin.",
        status: 500,
      };
    }

    if (!profile) {
      console.error("Recruitment profile not found:", {
        userId,
      });

      return {
        error: "Profil admin tidak ditemukan.",
        status: 403,
      };
    }

    console.log("Recruitment access verification:", {
      userId,
      role: profile.role,
      authorized: ["admin_editor", "super_admin"].includes(profile.role),
    });

    if (!["admin_editor", "super_admin"].includes(profile.role)) {
      return {
        error: "Role akun tidak memiliki akses Recruitment.",
        status: 403,
      };
    }

    return { adminClient, user: userData.user };
  } catch (error) {
    console.error("Recruitment verification error:", error);

    return {
      error: "Terjadi kesalahan saat memverifikasi akses admin.",
      status: 500,
    };
  }
}
