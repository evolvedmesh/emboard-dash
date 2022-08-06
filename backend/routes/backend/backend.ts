import express from 'express';
import discordOAuth from './auth/discord_auth';
import dashboard from './dashboard/dashboard';

const router = express.Router();

export default router;

router.use('/auth', discordOAuth);
router.use('/dashboard', dashboard);
