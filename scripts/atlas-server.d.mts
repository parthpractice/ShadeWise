import type { Server } from 'node:http'
export function createAtlasServer(
  key: string,
  request?: (url: URL, init: RequestInit) => Promise<Response>,
): Server
