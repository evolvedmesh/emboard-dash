import fetch from 'cross-fetch';
import { DISCORD_API, BACKEND, BACKEND_DEV } from './constants';

export function isDev() {
  return process.env.INDEV !== 'production';
}

export function getBackendUrl() {
  return isDev() ? BACKEND_DEV : BACKEND;
}

export function reqstr(endpoint: string): string {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${getBackendUrl()}${endpoint}`;
}

export function backendReqStr(endpoint: string) {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${reqstr('/api/backend')}${endpoint}`;
}

export function backendAuthReqStr(endpoint: string) {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${backendReqStr('/auth')}${endpoint}`;
}

export function backendDashboardReqStr(endpoint: string) {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${backendReqStr('/dashboard')}${endpoint}`;
}

export function buildAvatarUrl(userId: string, avatar: string) {
  return `https://cdn.discordapp.com/avatars/${userId}/${avatar}.png?size=128`;
}

export function buildGuildIconUrl(guildId: string, icon: string) {
  return `https://cdn.discordapp.com/icons/${guildId}/${icon}.png?size=256`;
}

export async function rgetHttp<T = any>
  (url: string, headers?: object, options?: RGetOptions): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };
  const res = await fetch(url, {
    method: 'GET',
    headers: initHeader
  });

  if (res.status === 401) {
    if (!options || options.redirUnauthedRes) {
      location.replace(reqstr('/dashboard'));
    }
  }

  let payload;
  let fatal = null;
  if (res.status === 200) {
    payload = await res.json() as T;
  } else {
    payload = null;
    fatal = await res.json() as EmboardServerError;
  }
  return {
    status: res.status,
    payload: payload,
    fatal: fatal
  };
}

export async function rpostHttp<T = any>
  (url: string, headers?: object, body?: object, options?: RGetOptions): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };

  const res = await fetch(url, {
    method: 'POST',
    headers: initHeader,
    body: body ? JSON.stringify(body) : undefined
  });

  if (res.status === 401) {
    if (!options || options.redirUnauthedRes) {
      location.replace(reqstr('/dashboard'));
    }
  }

  let payload;
  let fatal = null;
  if (res.status === 200) {
    payload = await res.json() as T;
  } else {
    payload = null;
    fatal = await res.json() as EmboardServerError;
  }
  return {
    status: res.status,
    payload: payload,
    fatal: fatal
  };
}

export async function rpatchHttp<T = any>
  (url: string, headers?: object, body?: object, options?: RGetOptions): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };

  const res = await fetch(url, {
    method: 'PATCH',
    headers: initHeader,
    body: body ? JSON.stringify(body) : undefined
  });

  if (res.status === 401) {
    if (!options || options.redirUnauthedRes) {
      location.replace(reqstr('/dashboard'));
    }
  }

  let payload;
  let fatal = null;
  if (res.status === 200) {
    payload = await res.json() as T;
  } else {
    payload = null;
    fatal = await res.json() as EmboardServerError;
  }
  return {
    status: res.status,
    payload: payload,
    fatal: fatal
  };
}

export async function rdeleteHttp<T = any>
  (url: string, headers?: object, body?: object, options?: RGetOptions): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };

  const res = await fetch(url, {
    method: 'DELETE',
    headers: initHeader,
    body: body ? JSON.stringify(body) : undefined
  });

  if (res.status === 401) {
    if (!options || options.redirUnauthedRes) {
      location.replace(reqstr('/dashboard'));
    }
  }

  let payload;
  let fatal = null;
  if (res.status === 200) {
    payload = await res.json() as T;
  } else {
    payload = null;
    fatal = await res.json() as EmboardServerError;
  }
  return {
    status: res.status,
    payload: payload,
    fatal: fatal
  };
}

export async function rgetDiscord<T>
  (endpoint: string, accessToken?: string): Promise<RGetResponse<T>> {
  const apiUrl = endpoint.startsWith(DISCORD_API)
    ? endpoint.replace(DISCORD_API, '') : endpoint;
  const headers = { Authorization: `Bearer ${accessToken}` };
  const res = await fetch(
    `${DISCORD_API}${apiUrl}`,
    {
      method: 'GET', headers: accessToken ? headers : undefined
    });

  let payload;
  let fatal = null;
  if (res.status == 200) {
    payload = await res.json() as T;
  } else {
    payload = null;
    fatal = await res.json() as EmboardServerError;
  }

  return {
    status: res.status,
    payload: payload,
    fatal: fatal
  };
}

/**
 * Get channel name with prefix `#` or role name with prefix `@`
 * 
 * If entity with given id was not found return string `None`
 * 
 * @param array Array of either discord channels or discord roles
 * @param id ID of discord entity
 * @param isChannelArray whether param `array` should be a `Array<EmboardTextChannel` or `Array<EmboardRole>`
 */
export function getEntityNameOrNone<T extends EmboardDiscordEntity>(array: T[], id: string, isChannelArray = false) {
  const entity = array.find((e) => e.id === id);
  if (!entity) {
    return 'None';
  }
  var prefix = '@';
  if (isChannelArray) prefix = '#';
  return `${prefix}${entity.name}`;
}

/**
 * Check if a string is numeric
 * @param toCheck The string to check
 * @returns boolean
 */
export function isNumeric(toCheck: string): boolean {
  return /^-?\d+$/.test(toCheck);
}

/**
 * Discord Snowflake
 */
export type Snowflake = `${bigint}`;

/**
 * Check if given ID is a `Snowflake` parsable
 * @param id The id to check
 * @returns boolean
 */
export function isSnowflake(id: string): id is Snowflake {
  return BigInt(id).toString() === id;
}