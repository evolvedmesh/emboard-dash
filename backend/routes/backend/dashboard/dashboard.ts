import express from 'express';
import {
  decryptPayload, emboardApiReqStr, isAuthed, jwtVerify,
  reportErrorHandler, tsenv, rgetHttpNext, authedGuildCheck, sendChangeLogEmbed,
  okResponse, forbiddenResponse, unAuthorizedResponse, badRequestResponse, rpatchHttpNext, rpostHttpNext
} from '../../../../pages/utils';
import { rgetDiscord } from '../../../../pages/utils_client';

const router = express.Router();

export default router;

router.get('/mutual_guilds', isAuthed, async function (req, res) {
  try {
    const decryptedPayload =
      await decryptPayload(req.headers.emb_token as string);
    const jwtFromClient = await jwtVerify(decryptedPayload, tsenv.AT_SECRET);
    let sessUser = req.user as User;
    let discordApiRes;
    try {
      discordApiRes =
        await rgetDiscord<PartialGuild[]>(
          '/users/@me/guilds', jwtFromClient!.accessToken);
    } catch (e) {
      return await reportErrorHandler(e, res);
    }
    if (discordApiRes.status == 401) {
      return unAuthorizedResponse(res);
    }
    else if (discordApiRes.status == 400) {
      return badRequestResponse(res);
    }

    let newGuilds = discordApiRes.payload!;

    const locals = req.app.locals as ExpressLocals;
    const discordAuthCol = locals.discordAuthCol;
    const guildConfigCol = locals.guildConfigCol;

    const mutualGuilds: PartialGuild[] = [];
    let authedGuilds: string[] = [];
    for (let i = 0; i < newGuilds.length; i++) {
      let guildConfig =
        await guildConfigCol.findOne({ guildId: newGuilds[i].id });
      if (guildConfig) {
        if ((newGuilds[i].permissions & 32) === 32) {
          mutualGuilds.push(newGuilds[i]);
          authedGuilds.push(newGuilds[i].id);
        } else { continue; };
      } else { continue; };
    }

    await discordAuthCol.updateOne(
      { discordId: sessUser.discordId }, { $set: { guilds: authedGuilds } });

    return okResponse(res, mutualGuilds);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.get('/emboard_guild/guild_data/:guildId', isAuthed, async function (req, res) {
  try {
    const user = req.user! as User;
    const guildId = req.params.guildId as string;
    // checks
    if (!authedGuildCheck(user.guilds, guildId)) {
      return forbiddenResponse(res);
    }

    const embApiRes = await rgetHttpNext<EmboardGuild>(
      emboardApiReqStr(`/emboard/get_guild/${guildId}`),
      { Authorization: tsenv.EMBOARD_API_KEY }
    );
    const guildConfigCol = (req.app.locals as ExpressLocals).guildConfigCol;
    const dbRes = await guildConfigCol.findOne<GuildConfigDoc>({ guildId: guildId });
    if (embApiRes.status !== 200 && !dbRes) {
      return res.status(embApiRes.status).json(null);
    }

    return res.status(200).json(
      { guildInfo: embApiRes.payload, guildConfig: dbRes });
  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.get('/emboard_guild/leaderboard/:guildId', async function (req, res) {
  try {
    const guildId = req.params.guildId as string;
    
    const pointsCol = (req.app.locals as ExpressLocals).pointsCol;
    const dbResPointsCol = await pointsCol.find({ guildId: guildId }).toArray();
    if (!dbResPointsCol) {
      return res.status(404).json(null);
    }
    if (dbResPointsCol.length == 0) {
      return res.status(404).json(null);
    }

    const embApiRes = await rgetHttpNext<EmboardGuild>(
      emboardApiReqStr(`/emboard/get_guild/${guildId}`),
      { Authorization: tsenv.EMBOARD_API_KEY }
    );

    return res.status(200).json({
      guildName: embApiRes.payload!.name,
      leaderboard: dbResPointsCol.sort((a,b) => parseInt(b.points) - parseInt(a.points))
    });
  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});


router.post('/edit/send_embed', isAuthed, async function (req, res) {
  try {
    const user = req.user! as User;
    const body = req.body as SendEmbedEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }

    const embApiRes = await rpostHttpNext(
      emboardApiReqStr('/emboard/send_embed'),
      { Authorization: tsenv.EMBOARD_API_KEY },
      body
    );

    if (embApiRes.status !== 200) {
      return res.status(embApiRes.status).json(null);
    }

    return res.status(200).json(null);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/ban_on_warns', isAuthed, async function (req, res) {
  try {
    const user = req.user! as User;
    const body = req.body as BanOnWarnEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }
    if (isNaN(body.amount)) {
      return badRequestResponse(res, { message: 'amount field must be a number (< 100 >= 0)' });
    }
    if (body.amount > 100 || body.amount < 0) {
      return badRequestResponse(res, { message: 'amount field must be a number (< 100 >= 0)' });
    }

    const locals = req.app.locals as ExpressLocals;

    const dbRes = await locals.guildConfigCol.findOneAndUpdate(
      { guildId: body.guildId },
      { $set: { banonwarns: body.amount } }
    );
    const configDoc = dbRes.value as unknown as GuildConfigDoc;

    await sendChangeLogEmbed(
      body.guildId,
      configDoc.botlogchan,
      `<@${user.discordId}> set ban on warns amount to: \`${body.amount}\``);

    return okResponse(res);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/bot_log_channel', isAuthed, async function (req, res) {
  try {

    const user = req.user! as User;
    const body = req.body as XLogChannelEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }
    try {
      parseInt(body.channelId);
    } catch (e) {
      return badRequestResponse(res, { message: 'channelId field must be a valid snowflake' });
    }

    const locals = req.app.locals as ExpressLocals;

    await locals.guildConfigCol.findOneAndUpdate(
      { guildId: body.guildId },
      { $set: { botlogchan: body.channelId } }
    );


    await sendChangeLogEmbed(
      body.guildId,
      body.channelId,
      'Channel set to log important bot usage');

    return okResponse(res);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/point_log_channel', isAuthed, async function (req, res) {
  try {

    const user = req.user! as User;
    const body = req.body as XLogChannelEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }
    try {
      parseInt(body.channelId);
    } catch (e) {
      return badRequestResponse(res, { message: 'channelId field must be a valid snowflake' });
    }

    const locals = req.app.locals as ExpressLocals;

    await locals.guildConfigCol.findOneAndUpdate(
      { guildId: body.guildId },
      { $set: { pointlogchan: body.channelId } }
    );

    await sendChangeLogEmbed(
      body.guildId,
      body.channelId,
      'Channel set to log changes in leaderboard');

    return okResponse(res);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/mod_role', isAuthed, async function (req, res) {
  try {

    const user = req.user! as User;
    const body = req.body as XEditRoleEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }
    try {
      parseInt(body.roleId);
    } catch (e) {
      return badRequestResponse(res, { message: 'channelId field must be a valid snowflake' });
    }

    const locals = req.app.locals as ExpressLocals;

    const dbRes = await locals.guildConfigCol.findOneAndUpdate(
      { guildId: body.guildId },
      { $set: { modrole: body.roleId } }
    );

    const configDoc = dbRes.value as unknown as GuildConfigDoc;

    await sendChangeLogEmbed(
      body.guildId,
      configDoc.botlogchan,
      `<@${user.discordId}> set moderator role to <@&${body.roleId}>`);

    return okResponse(res);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/point_giver_role', isAuthed, async function (req, res) {
  try {

    const user = req.user! as User;
    const body = req.body as XEditRoleEndpointBody;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }
    try {
      parseInt(body.roleId);
    } catch (e) {
      return badRequestResponse(res, { message: 'channelId field must be a valid snowflake' });
    }

    const locals = req.app.locals as ExpressLocals;

    const dbRes = await locals.guildConfigCol.findOneAndUpdate(
      { guildId: body.guildId },
      { $set: { pointgiverrole: body.roleId } }
    );

    const configDoc = dbRes.value as unknown as GuildConfigDoc;

    await sendChangeLogEmbed(
      body.guildId,
      configDoc.botlogchan,
      `<@${user.discordId}> set point giver role to <@&${body.roleId}>`);

    return okResponse(res);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.delete('/edit/danger_zone/reset/:type', isAuthed, async function (req, res) {
  try {
    const body = req.body as EditEndpointBody;
    const user = req.user! as User;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }

    const dgtype = req.params.type;
    const locals = req.app.locals as ExpressLocals;
    const configDoc = await locals.guildConfigCol.findOne({ guildId: body.guildId });

    if (dgtype === 'leaderboard') {
      await locals.pointsCol.deleteMany({ guildId: body.guildId });
      if (configDoc) {
        await sendChangeLogEmbed(
          body.guildId,
          configDoc.botlogchan,
          `<@${user.discordId}> reset leaderboard!`);
      }
      return okResponse(res);
    }

    if (dgtype === 'config') {
      await locals.guildConfigCol.deleteMany({ guildId: body.guildId });
      if (configDoc) {
        await sendChangeLogEmbed(
          body.guildId,
          configDoc.botlogchan,
          `<@${user.discordId}> reset server configurations!
          *Any changes made will not be logged until log channel is setup again*`);
      }
      return okResponse(res);
    }

    if (dgtype === 'all') {
      await locals.pointsCol.deleteMany({ guildId: body.guildId });
      await locals.guildConfigCol.deleteMany({ guildId: body.guildId });
      await locals.warningsCol.deleteMany({ guildId: body.guildId });
      if (configDoc) {
        await sendChangeLogEmbed(
          body.guildId,
          configDoc.botlogchan,
          `<@${user.discordId}> removed all data related to this server from database!
          \n*This action does not cancel premium*`);
      }
      return okResponse(res);
    }

    return badRequestResponse(res,
      { message: 'Danger zone type must be either \'leaderboard\' or \'settings\' or \'all\'' });

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.patch('/edit/leaderboard', isAuthed, async function (req, res) {
  try {

    const body = req.body as EditLeaderboardEndpointBody;
    const user = req.user! as User;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }

    const embApiRes = await rpatchHttpNext(
      emboardApiReqStr(`/emboard/add_points`),
      { Authorization: tsenv.EMBOARD_API_KEY },
      {
        authorId: user.discordId,
        stagedIds: body.stagedIds,
        pointsToAdd: body.pointsToAdd,
        guildId: body.guildId
      }
    );

    return res.json(null).status(embApiRes.status);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.post('/edit/role_on_point', isAuthed, async function (req, res) {
  try {

    const body = req.body as RoleOnPointEndpointBody;
    const user = req.user! as User;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }

    const locals = req.app.locals as ExpressLocals;
    const dbRes = await locals.guildConfigCol
      .findOneAndUpdate({ guildId: body.guildId }, { $set: { roproles: body.payload } });

    const configDoc = dbRes.value as unknown as GuildConfigDoc;

    let updatedRopRolesString = '';
    for (let i = 0; i < configDoc.roproles!.length; i++) {
      const elem = configDoc.roproles![i];
      updatedRopRolesString += `\n**${elem.points}** -> <@&${elem.id}>`;
    }

    await sendChangeLogEmbed(
      body.guildId,
      configDoc.botlogchan,
      `<@${user.discordId}> updated a reward role!\n${updatedRopRolesString}`);

    return res.json(null).status(200);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});

router.patch('/edit/clean_leaderboard', isAuthed, async function (req, res) {
  try {

    const body = req.body as RoleOnPointEndpointBody;
    const user = req.user! as User;

    // checks
    if (!authedGuildCheck(user.guilds, body.guildId)) {
      return forbiddenResponse(res);
    }

    const embApiRes = await rpatchHttpNext(
      emboardApiReqStr(`/emboard/clean_leaderboard`),
      { Authorization: tsenv.EMBOARD_API_KEY },
      {
        guildId: body.guildId
      }
    );

    return res.json(null).status(embApiRes.status);

  } catch (e: any) {
    return await reportErrorHandler(e, res);
  }
});