import 'dotenv/config';
import https from 'https';
import express from 'express';
import cors from 'cors';
// import helmet from 'helmet';
import passport from 'passport';
import expressSession from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'path';
import fs from 'fs/promises';
import next from 'next';
import backendRoute from './routes/backend/backend';
import { getCorrectDomain, 
  getDbUrlEnv, tsenv, getDbName } from './utils';
import mongoose from 'mongoose';
import { isDevB } from './utils';
import { DAYS_5_IN_MILLISECONDS } from '../util_client/constants';

const port = isDevB() ? 3001 : 443;
const hostname = isDevB() ? 'localhost' : '0.0.0.0';
const app = isDevB() ? next({ dev: true, customServer: true })
    : next({ dev: false, customServer: true });
const handler = app.getRequestHandler();

async function prepServer() {
  try {
    await app.prepare();
    const expressInst = express();

    // init db
    try {
      await mongoose.connect(getDbUrlEnv());
      console.log(`DB CONNECTED! [in development ?: ${isDevB()}]`);
      const db = mongoose.connection.getClient().db(getDbName());
      expressInst.locals.discordAuthCol = db.collection('oauth2_users');
      expressInst.locals.guildConfigCol = db.collection('guildconfig');
      expressInst.locals.pointsCol = db.collection('points');
      expressInst.locals.warningsCol = db.collection('warnings');
    } catch(e) {
      console.log('failed to connect mongodb');
    }

    // init middleware
    expressInst.use(express.json());
    expressInst.set('trust proxy', 1);
    expressInst.use(expressSession({
      secret: tsenv.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      name: 'emboard_discord_auth',
      store: MongoStore.create(
        {client: (await mongoose.connection.asPromise()).getClient()} as any),
      cookie: {
        secure: isDevB() ? false : true,
        maxAge: DAYS_5_IN_MILLISECONDS
      }
    }));
    expressInst.use(passport.initialize());
    expressInst.use(passport.session());
    expressInst.use(cors({
      origin: [getCorrectDomain(), 'i.ibb.co', 'discord.com', 'cdn.discordapp.com'],
    }));
    // expressInst.use(helmet());

    expressInst.use('/api/backend', backendRoute);
    expressInst.all('*', function(req, res) {
      return handler(req, res);
    });

    if (isDevB()) {
      expressInst.listen(port, hostname, function() {
        console.log(`Started server on http://${hostname}:${port}`);
      });
    } else {
      const serverOptions = {
        cert: await fs.readFile(path.join(__dirname, '../../ssl_cert/cert.pem')),
        key: await fs.readFile(path.join(__dirname, '../../ssl_cert/key.pem'))
      };
      https.createServer(serverOptions, expressInst).listen(port, hostname, function() {
        console.log(
          `Server running on ${isDevB() ? `http://localhost:${port}` 
              : 'https://emboard.evolvedmesh.com'}`);
      });
    }

  } catch(e) {
    console.error(e);
  }
}
prepServer();
