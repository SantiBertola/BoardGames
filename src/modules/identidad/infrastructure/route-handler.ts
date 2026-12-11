import "server-only";
import { getAuth } from "./auth";

/**
 * Atiende /api/auth/* (lo usa Better Auth para el login con Google en la HU-02
 * y para consultar la sesión).
 */
const handle = (request: Request) => getAuth().handler(request);

export const authRouteHandler = { GET: handle, POST: handle };
