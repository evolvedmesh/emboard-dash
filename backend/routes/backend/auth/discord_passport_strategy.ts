import passport from 'passport';
import { Strategy as DiscordStrategy } from 'passport-discord';
import { getClientIdEnv, getClientSecretEnv, 
  reportErrorHandler } from '../../../../pages/utils';
import { getBackendUrl } from '../../../../pages/utils_client';
import { AccessTokenBucket } from './buckets';
import OAUser from './db_oauth_user';

passport.serializeUser(function(user, cb) {
  cb(null, (user as User).discordId);
});
passport.deserializeUser(async function(discordId: string, cb) {
  try {
    const user = await OAUser.findOne({discordId: discordId});
    return user ? cb(null, user) : cb(null, null);
  } catch(err) {
    cb(err, null);
  }
});

passport.use(new DiscordStrategy({
  clientID: getClientIdEnv(),
  clientSecret: getClientSecretEnv(),
  callbackURL: `${getBackendUrl()}/api/backend/auth/discord/callback`,
  scope: ['identify', 'email', 'guilds'],
  passReqToCallback: true
}, async function(req, accessToken, _refreshToken, profile, cb) {
  try {
    const res = 
    await OAUser.findOneAndUpdate({discordId: profile.id}, {$set : {
        username: `${profile.username}#${profile.discriminator}`,
        email: profile.email,
        avatar: profile.avatar,
        lastLogin: Date.now()
      } as any
    }, {upsert: true, new: true}) as User;

    AccessTokenBucket.addItem(
      {discordId: res.discordId, accessToken: accessToken}
    );
    
    cb(null, res);
  } catch(e) {
    await reportErrorHandler(e, req.res!);
    cb(null, undefined);
  }
  
}));