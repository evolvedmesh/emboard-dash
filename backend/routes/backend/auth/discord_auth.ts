import express from 'express';
import passport from 'passport';
import { discordLogout, isAuthed, jwtSign, encryptPayload, decryptPayload,
  reportErrorHandler, tsenv } from '../../../../pages/utils';
import { getBackendUrl, reqstr } from '../../../../pages/utils_client';
import OAUser from './db_oauth_user';
import './discord_passport_strategy';
import jwtDecode, { JwtPayload } from "jwt-decode";
import { AccessTokenBucket } from './buckets';

const router = express.Router();

export default router;

router.get('/discord', passport.authenticate('discord'));
router.get('/discord/callback', passport.authenticate('discord', {
  failureRedirect: reqstr('/dashboard')
}), function(_req, res) {
  return res.redirect(reqstr('/dashboard'));
});

router.get('/discord/logout', async function(req, res) {
  if (req.user) {
    await discordLogout(req, res);
    return res.status(200).json(null);
  } else {
    return res.status(200).json(null);
  }
}) ;

router.get('/discord/get_oauth_user', async function(req, res) {
  try {
    if(req.user) {
      let userData = await OAUser.findOne(
        {discordId: (req.user as User).discordId});
      return res.status(200).json(userData);
    } else {
      return res.status(401).json({message: 'not logged in'});
    }
  } catch(e: any) {
    return await reportErrorHandler(e, res);
  }
  
});

router.get('/discord/is_user_authed', async function(req, res) {
  return req.user ? res.status(200).json({authed: true}) 
    : res.status(401).json({authed: false});
});

router.get('/discord/handle_access_token', isAuthed, async function(req, res) {
  try {
    const bucketUser = AccessTokenBucket.getItem((req.user as User).discordId);
    if (bucketUser) {
      try {
        var token = await jwtSign(
          {accessToken: bucketUser.accessToken},
          tsenv.AT_SECRET,
          {expiresIn: '5d'}
        );
      } catch(e) {
        return await reportErrorHandler(e, res);
      }
      AccessTokenBucket.removeItem(bucketUser);
      const encryptedToken = await encryptPayload(token);
      return res.status(200).json(encryptedToken);
    } else {
      const tokenFromClient = req.headers.emb_token as string;
      if (!(tokenFromClient === 'null')) {
        const decryptedPayload = 
          await decryptPayload(tokenFromClient);
        const decoded = 
          jwtDecode<JwtPayload>(decryptedPayload);
        if (decoded.exp! <= (Date.now() / 1000)) {
          await discordLogout(req, res);
          return res.status(200).json(null);
        } else {
          return res.status(200).json(null);
        }
      } else {
        await discordLogout(req, res);
        return res.status(200).json(null).redirect(getBackendUrl());
      }
    }
  } catch(e: any) {
    return await reportErrorHandler(e, res);
  }
});