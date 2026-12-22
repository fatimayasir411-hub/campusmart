// Same JSON error shape for every API route: { error: { code, message } }
export function apiError(status: 400 | 401 | 403 | 404 | 409 | 500, message: string) {
  return Response.json({ error: { code: status, message } }, { status });
}

// Structured log line with request duration
function logRequest(req: Request, status: number, start: number) {
  console.log(JSON.stringify({ level: "info", method: req.method, path: new URL(req.url).pathname, status, ms: Date.now() - start }));
}

// Wraps a route handler so every API request is logged with its status and duration
export function logged<C>(handler: (req: Request, ctx: C) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    const start = Date.now();
    const res = await handler(req, ctx);
    logRequest(req, res.status, start);
    return res;
  };
}
