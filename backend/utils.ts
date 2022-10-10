import fetch from 'node-fetch';
import https from 'https';
import uniqid from 'uniqid';
import { NextFunction, Request, Response } from 'express';
import { BACKEND, BACKEND_DEV, ERR_CODE_PREFIX } from '../util_client/constants';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

export const tsenv = {
  CLIENT_ID: process.env.CLIENT_ID as string,
  CLIENT_ID_DEV: process.env.CLIENT_ID_DEV as string,
  CLIENT_SECRET: process.env.CLIENT_SECRET as string,
  CLIENT_SECRET_DEV: process.env.CLIENT_SECRET_DEV as string,
  DB: process.env.DB as string,
  DB_DEV: process.env.DB_DEV as string,
  SESSION_SECRET: process.env.SESSION_SECRET as string,
  AT_SECRET: process.env.AT_SECRET as string,
  AT_ENC_KEY: process.env.AT_ENC_KEY as string,
  AT_ENV_IV: process.env.AT_ENV_IV as string,
  EMBOARD_API: process.env.EMBOARD_API as string,
  EMBOARD_API_DEV: process.env.EMBOARD_API_DEV as string,
  EMBOARD_API_KEY: process.env.EMBOARD_API_KEY as string,
  ERR_LOG_CHANNEL: process.env.ERR_LOG_CHANNEL as string,
  ERR_LOG_CHANNEL_DEV: process.env.ERR_LOG_CHANNEL_DEV as string
};

/**
 * Utils
 */
/** */

export function isDevB() {
  return process.env.NODE_ENV !== 'production';
}

export function getBackendUrl() {
  return isDevB() ? BACKEND_DEV : BACKEND;
}

export function reqstr(endpoint: string): string {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${getBackendUrl()}${endpoint}`;
}

export function getCorrectDomain() {
  return isDevB() ? 'http://localhost:3001' : 'https://emboard.evolvedmesh.com';
}

export function getClientIdEnv() {
  return isDevB() ? tsenv.CLIENT_ID_DEV : tsenv.CLIENT_ID;
}

export function getClientSecretEnv() {
  return isDevB() ? tsenv.CLIENT_SECRET_DEV : tsenv.CLIENT_SECRET;
}

export function getDbUrlEnv() {
  return isDevB() ? tsenv.DB_DEV : tsenv.DB;
}

export function getDbName() {
  return isDevB() ? 'emboard_d_test' : 'Emboard_main';
}

export function getEmboardApi() {
  return isDevB() ? tsenv.EMBOARD_API_DEV : tsenv.EMBOARD_API;
}

export function emboardApiReqStr(endpoint: string) {
  if (!endpoint.startsWith('/')) throw Error('\'/\' is not prepended');
  return `${getEmboardApi()}${endpoint}`;
}

export function getErrorLogChannel() {
  return isDevB() ? tsenv.ERR_LOG_CHANNEL_DEV : tsenv.ERR_LOG_CHANNEL;
}

/**
 * Functionality
 */
export function okResponse(res: Response, payload?: object) {
  return res.status(200).json(payload ? payload : null);
}
export function serverErrorResponse(res: Response, payload?: object) {
  return res.status(500).json(payload ? payload : null);
}
export function unAuthorizedResponse(res: Response, payload?: object) {
  return res.status(401).json(payload ? payload : null);
}
export function badRequestResponse(res: Response, payload?: object) {
  return res.status(400).json(payload ? payload : null);
}
export function forbiddenResponse(res: Response, payload?: object) {
  return res.status(403).json(payload ? payload : null);
}

/**
 * Send an error log to log channel on discord
 */
export async function sendErrorLog(
  _title: string, _trace: string, _errorId: string) {

}

export function isAuthed(req: Request, res: Response, next: NextFunction) {
  if (req.user) {
    next();
    return;
  }
  return res.status(401).json({ message: 'not authorized' });
}

export async function discordLogout(req: Request, res: Response) {
  req.logOut(() => { });
  req.session.destroy(async function (err) {
    if (err) {
      return await reportErrorHandler(err, res);
    }
    return;
  });
}

export async function reportErrorHandler(e: any, res: Response) {
  console.log(e);
  const eid = uniqid(ERR_CODE_PREFIX);
  if (e instanceof String) {
    await sendErrorLog('', (e as string), eid);
  } else {
    await sendErrorLog(e.name, e.stack, eid);
  }
  return res.status(500).json({ message: `${eid}` });
}

export async function rgetHttpNext<T = any>
  (url: string, headers?: object): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };
  const res =
    await fetch(url, {
      method: 'GET',
      headers: initHeader,
      agent: agentOrUndefined(url)
    });

  let payload;
  let fatal = null;
  if (res.status == 200) {
    payload = (await res.json()) as T;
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

export async function rpostHttpNext<T = any>
  (url: string, headers?: object, body?: object): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };
  const res =
    await fetch(url, {
      method: 'POST',
      headers: initHeader,
      body: body ? JSON.stringify(body) : undefined,
      agent: agentOrUndefined(url)
    });

  let payload;
  let fatal = null;
  if (res.status == 200) {
    payload = (await res.json()) as T;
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

export async function rpatchHttpNext<T = any>
  (url: string, headers?: object, body?: object): Promise<RGetResponse<T>> {
  const initHeader = { 'Content-Type': 'application/json', ...(headers ? headers : []) };
  const res =
    await fetch(url, {
      method: 'PATCH',
      headers: initHeader,
      body: body ? JSON.stringify(body) : undefined,
      agent: agentOrUndefined(url)
    });

  let payload;
  let fatal = null;
  if (res.status == 200) {
    payload = (await res.json()) as T;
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

export async function jwtSign
  (payload: object, key: string, options: jwt.SignOptions): Promise<string> {
  return new Promise(function (resolve, reject) {

    jwt.sign(payload, key, options, function (err, encodedToken) {
      if (err) {
        return reject(err);
      } else {
        if (encodedToken) {
          resolve(encodedToken);
        } else {
          reject('undefined');
        }
      }
    });
  });
}

export async function jwtVerify
  (toVerify: string, key: string): Promise<AccessTokenJWT | null> {
  return new Promise(function (resolve, _reject) {
    jwt.verify(toVerify, key, function (err, decodedToken) {
      if (err) {
        resolve(null);
      } else {
        resolve(decodedToken as AccessTokenJWT);
      }
    });
  });
}

export async function encryptPayload
  (payload: string): Promise<string> {
  return new Promise(function (resolve, reject) {
    try {
      const key = tsenv.AT_ENC_KEY.slice(0, 32);
      const iv = tsenv.AT_ENV_IV.slice(0, 16);
      const encrypter = crypto.createCipheriv('aes-256-cbc', key, iv);
      let encryptedMsg =
        encrypter.update(payload, 'utf8', 'hex');
      encryptedMsg += encrypter.final('hex');
      resolve(encryptedMsg);
    } catch (e) {
      reject(e);
    }

  });
}

export async function decryptPayload
  (encryptedPayload: string): Promise<string> {
  return new Promise(function (resolve, reject) {
    try {
      const key = tsenv.AT_ENC_KEY.slice(0, 32);
      const iv = tsenv.AT_ENV_IV.slice(0, 16);
      const decrypter = crypto.createDecipheriv('aes-256-cbc', key, iv);
      let decryptedMsg = decrypter.update(encryptedPayload, 'hex', 'utf8');
      decryptedMsg += decrypter.final('utf8');
      resolve(decryptedMsg);
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Sends a log discord embed
 * 
 * *Contacts the emboard bot API*
 */
export async function sendChangeLogEmbed(guildId: string, channelId: string, content: string) {
  return await rpostHttpNext(
    emboardApiReqStr('/emboard/send_embed'),
    { Authorization: tsenv.EMBOARD_API_KEY },
    {
      guildId: guildId,
      channelId: channelId,
      payload: {
        description: content
      }
    }
  );
}

/**
 * Iterates through all Member's `PartialGuild`s to check if member is part of said guild
 * 
 * TODO: Find a more secure and realtime solution
 */
export function authedGuildCheck(guildIds: string[], incomingGuildId: string): boolean {
  for (const guildId of guildIds) {
    if (guildId == incomingGuildId) return true;
  }
  return false;
}

/**
 * Return https agent with emboard certificates or undefined
 * if URL does not match
 */
function agentOrUndefined(requestUrl: string): https.Agent | undefined {
  if (isDevB()) return undefined;
  if (requestUrl.includes(isDevB() ? tsenv.EMBOARD_API_DEV : tsenv.EMBOARD_API)) {
    return new https.Agent({
      rejectUnauthorized: false
    });
  } else return undefined;
}
