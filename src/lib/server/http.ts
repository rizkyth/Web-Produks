/** Kesalahan yang pesannya aman ditampilkan ke pengguna. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
  }
}

/** Menjalankan isi Route Handler dan mengubah kesalahan menjadi respons JSON. */
export async function respond(run: () => Promise<unknown>, status = 200): Promise<Response> {
  try {
    return Response.json(await run(), { status });
  } catch (error) {
    if (error instanceof ApiError) {
      return Response.json({ error: error.message }, { status: error.status });
    }
    console.error(error);
    return Response.json(
      { error: "Layanan sedang bermasalah. Silakan coba lagi." },
      { status: 500 }
    );
  }
}

export async function readJson(request: Request): Promise<unknown> {
  return request.json().catch(() => {
    throw new ApiError(400, "Format data tidak valid.");
  });
}
