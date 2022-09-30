import 'dotenv/config';
import https from 'https';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import passport from 'passport';
import expressSession from 'express-session';
import MongoStore from 'connect-mongo';
import path from 'path';
import fs from 'fs';
import next from 'next';
import nc from 'next-connect';
import backendRoute from './routes/backend/backend';
import { getCorrectDomain, 
  getDbUrlEnv, tsenv, getDbName } from './utils';
import mongoose from 'mongoose';
import { isDev } from '../util_client/utils_client';
import { DAYS_5_IN_MILLISECONDS } from '../util_client/constants';

const port = isDev() ? 3001 : 443;
const hostname = isDev() ? 'localhost' : '0.0.0.0';
const app = isDev() ? next({ dev: true, customServer: true })
    : next({ customServer: true });
const handler = app.getRequestHandler();
const serverOptions = isDev() ? null : {
  cert: fs.readFileSync(path.join(__dirname, './ssl_cert/cert.pem')),
  key: fs.readFileSync(path.join(__dirname, './ssl_cert/key.pem'))
};

async function prepServer() {
  try {
    const nconnect = nc();
    await app.prepare();
    const expressInst = express();

    // init db
    try {
      await mongoose.connect(getDbUrlEnv());
      console.log(`DB CONNECTED! [in development ?: ${isDev()}]`);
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
        secure: isDev() ? false : true,
        maxAge: DAYS_5_IN_MILLISECONDS
      }
    }));
    expressInst.use(passport.initialize());
    expressInst.use(passport.session());
    expressInst.use(cors({
      origin: getCorrectDomain()
    }));
    nconnect.use(helmet());
    
    expressInst.use('/api/backend', backendRoute);
    expressInst.all('*', function(req, res) {
      return handler(req, res);
    });

    const server = isDev() ? expressInst
        : https.createServer(serverOptions!, expressInst);

    server.listen(port, hostname, function() {
      console.log(
        `Server running on ${isDev() ? `http://localhost:${port}` 
            : 'https://emboard.evolvedmesh.com'}`);
    });

  } catch(e) {
    console.error(e);
  }
}
prepServer();