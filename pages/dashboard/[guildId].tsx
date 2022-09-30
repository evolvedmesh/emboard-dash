import { Avatar, Box, Button, Card, CardActions, CardContent, 
  Drawer, FormControl, InputLabel, List, ListItem, MenuItem, 
  Select, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import Layout from './Layout';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';
import { currentPageDashboard, sidebarOpen } from '../../util_client/state_bucket';
import { useAtom } from 'jotai';
import { backendDashboardReqStr, getEntityNameOrNone, reqstr, rgetHttp, 
  rpostHttp } from '../../util_client/utils_client';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';
import { useSnackbar } from 'notistack';
import { isMobile } from 'react-device-detect';
import CDivider from '../../components/Divider';
import muiTheme from '../../util_client/mui_theme';
import RewardRoleDialog from '../../components/dashboard/RewardRoleDialog';
import RewardRoleDelDialog from '../../components/dashboard/RewardRoleDelDialog';
import FullLoadingScreen from '../../components/FullLoadingScreen';
import EmbedDialog from '../../components/dashboard/EmbedDialog';
import DangerZoneOptionsDialog from '../../components/dashboard/DangerZoneOptionsDialog';
import EditLeaderboard from '../../components/dashboard/EditLeaderboard';
import CleanLeaderboardDialog from '../../components/dashboard/CleanLeaderboardDialog';

const drawerWidth = 240;
const colorPrimary = muiTheme.palette.text.primary;

export default function EditGuildDashboard() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [, setCurrentPage] = useAtom(currentPageDashboard);
  const [_sidebarOpen] = useAtom(sidebarOpen);

  const [guild, setGuild] = useState<EmboardGuild|null>(null);
  const [guildConfig, setGuildConfig] = useState<GuildConfigDoc|null>(null);

  // card states
  const [bow, setBow] = useState<string>('');
  const [botLogChannel, setBotLogChannel] = useState('0');
  const [pointLogChannel, setPointLogChannel] = useState('0');
  const [modRole, setModRole] = useState('0');
  const [pgRole, setPgRole] = useState('0');
  const [roproles, setRoproles] = useState<Roprole[]>([]);

  // dialog states
  const [roproleDialogEditOpen, setRoproleDialogEditOpen] = useState(false);
  const [roproleDialogCreateOpen, setRoproleDialogCreateOpen] = useState(false);

  const [delRoproleDialogOpen, setDelRoproleDialogOpen] = useState(false);

  const [embedDialogOpen, setEmbedDialogOpen] = useState(false);

  const [dgzoneDialogOpen, setDgzoneDialongOpen] = useState(false);

  const [editLbDialogOpen, setEditLbDialogOpen] = useState(false);
  
  const [cleanLeaderboardDialogOpen, setCleanLeaderboardDialogOpen] = useState(false);

  // misc states
  const [currentSelectedRoprole, setCurrentSelectedRoprole] = useState<Roprole|null>(null);

  const [currentToDelRoproleIndex, setCurrentToDelRoproleIndex] = useState<number|null>(null);

  const [bowFieldError, setBowFieldError] = useState(false);
  const [bowFieldErrorText, setBowFieldErrorText] = useState<string>('');

  function handleRoproleDialogEditOpen() {
    setRoproleDialogEditOpen(true);
  }
  function handleRoproleDialogEditClose() {
    setRoproleDialogEditOpen(false);
    setCurrentSelectedRoprole(null);
  }

  function handleRoproleDialogCreateOpen() {
    if ((roproles.length + 1) > 15) {
      sendErrorMsg(0, {enqueueSnackbar, closeSnackbar}, true, false, 'Cannot add more than 15 reward roles');
      return;
    }
    setRoproleDialogCreateOpen(true);
  }
  function handleRoproleDialogCreateClose() {
    setRoproleDialogCreateOpen(false);
  }

  function handleDelRoproleDialogOpen() {
    setDelRoproleDialogOpen(true);
  }
  function handleDelRoproleDialogClose() {
    setDelRoproleDialogOpen(false);
    setCurrentToDelRoproleIndex(null);
  }
  
  function handleEmbedDialogClose() {
    setEmbedDialogOpen(false);
  }

  function handleDgzoneDialogClose() {
    setDgzoneDialongOpen(false);
  }

  function handleEditLbDialogClose() {
    setEditLbDialogOpen(false);
  }

  function handleCleanLeaderboardDialogClose() {
    setCleanLeaderboardDialogOpen(false);
  }

  
  function validateBanOnWarnsField() {
    if (!(bow.trim() === '')) {
      if (!bow.match(/^\d+$/)) {
        setBowFieldError(true);
        setBowFieldErrorText('Amount can only contain numbers!');
        return;
      }
      if (parseInt(bow) < 0) {
        setBowFieldError(true);
        setBowFieldErrorText('Amount cannot be less than 0');
        return;
      }
      if (parseInt(bow) > 100) {
        setBowFieldError(true);
        setBowFieldErrorText('Amount cannot be greater than 100');
        return;
      }
    }
    setBowFieldError(false);
    setBowFieldErrorText('');
  }
  
  /**
   * API CALLS
   */
  /** */

  async function fetchGuildInfo() {
    const guildId = window.location.pathname.split('/').pop();
    const res = await rgetHttp<GuildEndpoint>(
      backendDashboardReqStr(`/emboard_guild/guild_data/${guildId}`)
    );
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      setGuild(res.payload!.guildInfo);
      setGuildConfig(res.payload!.guildConfig);
      const pgName = res.payload ? 
          (isMobile ? res.payload!.guildInfo.name : `edit_server -> ${res.payload!.guildInfo.name}`) : 'edit_server';
      setCurrentPage(pgName);
      setRoproles(res.payload!.guildConfig.roproles ? res.payload!.guildConfig.roproles : []);
    }
  }
  
  async function updateBanOnWarns() {
    if (bowFieldError && (bow === '')) return;
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/ban_on_warns'),
      {},
      {guildId: guild!.id, amount: (bow.trim() == '') ? 0 : parseInt(bow)}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
  }

  async function updateBotLogChannel() {
    if (botLogChannel === '0') return;
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/bot_log_channel'),
      {},
      {guildId: guild!.id, channelId: botLogChannel}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
  }

  async function updatePointLogChannel() {
    if (pointLogChannel === '0') return;
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/point_log_channel'),
      {},
      {guildId: guild!.id, channelId: pointLogChannel}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
  }

  async function updateModRole() {
    if (modRole === '0') return;
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/mod_role'),
      {},
      {guildId: guild!.id, roleId: modRole}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
  }

  async function updatePointGiverRole() {
    if (pgRole === '0') return;
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/point_giver_role'),
      {},
      {guildId: guild!.id, roleId: pgRole}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
  }

  /**
   * useEffects
   */

  useEffect(function() {
    setCurrentPage('edit_server');
    fetchGuildInfo();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(function() {
    validateBanOnWarnsField();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bow]);

  return (
    <Layout>
      <Box sx={{ display: 'flex' }}>
        <Drawer
          open={isMobile ? !_sidebarOpen : _sidebarOpen}
          className={styles.sidebar}
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
          variant={isMobile ? 'temporary' : 'persistent'}
          anchor="left"
        >
          {
            (guild && guildConfig) ? 

            <List className={styles.sidebarItems}>
              <ListItem>
                <Avatar className={styles.sidebarGuildAvatar} src={guild.icon} />
              </ListItem>

              <CDivider marginTop={3} marginBottom={3}/>

              <Typography className={styles.guildInfo}>
                {`id: ${guild.id}`}
              </Typography>
              <Typography className={styles.guildInfo}>
                {`name: ${guild.name}`}
              </Typography>
              <Typography className={styles.guildInfo}>
                {`boosts: ${guild.premiumSubscriptionCount}`}
              </Typography>
              <Typography className={styles.guildInfo}>
                {`channels: ${guild.textChannels.length + guild.voiceChannels.length}`}
              </Typography>
              <Typography className={styles.guildInfo}>
                {`roles: ${guild.roles.length}`}
              </Typography>

              <CDivider marginTop={3} marginBottom={3}/>
              
              <Button className={styles.sidebarButton} variant="contained" 
                onClick={() => {window.open(reqstr(`/leaderboard/${guild.id}`), '_blank')!.focus();}}
              >
                {"View leaderboard"}
              </Button>

              <CDivider marginTop={3} marginBottom={3}/>
              
              <Button className={styles.sidebarButton} variant="contained"
                onClick={() => {setEditLbDialogOpen(true);}}
              >
                {"Edit leaderboard"}
              </Button>

              <Button className={styles.sidebarButton} variant="contained"
                onClick={() => {setCleanLeaderboardDialogOpen(true);}}
              >
                {"Clean leaderboard"}
              </Button>

              <CDivider marginTop={3} marginBottom={3}/>

              <Button className={styles.sidebarButton} variant="contained" onClick={() => {setEmbedDialogOpen(true);}}>
                {"Send embed"}
              </Button>

              <CDivider marginTop={3} marginBottom={3}/>
              
              <Button className={styles.sidebarButtonDangerZone} variant="contained" 
                onClick={() => {setDgzoneDialongOpen(true);}}
              >
                {"Danger zone options"}
              </Button>
            </List>

            : null
          }
        </Drawer>
        
        {
          (guild && guildConfig) ?

            <div className={styles.dcardList}>

              {/* 
                Ban on warns
              */}

              <Card className={styles.dcard} elevation={24}>
                <CardContent>
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Ban on warns'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 12 }}>
                    {`current: ${(guildConfig!.banonwarns === 0) ? 'Not set' : guildConfig!.banonwarns}`}
                  </Typography>
                  <TextField 
                    label="Enter amount" 
                    variant="outlined" 
                    sx={{input:{color:'white'}}} 
                    focused
                    onInput={(e:any) => {setBow(e.target.value);}}
                    error={bowFieldError}
                    helperText={bowFieldErrorText}
                  />
                </CardContent>

                <CardActions>
                  <Button size="small" variant="contained" onClick={updateBanOnWarns}
                    className={styles.dcardUpdateButton}
                  >
                    Update
                  </Button>
                </CardActions>
              </Card>
              
              {/* 
                Bot log channel
              */}

              <Card className={styles.dcard} elevation={24}>
                
                <CardContent>
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Log channel'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 12 }}>
                    {`current: ${getEntityNameOrNone(guild.textChannels, guildConfig!.botlogchan, true)}`}
                  </Typography>

                  <FormControl variant="filled" sx={{ minWidth: '100%'}}>
                    <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select channel</InputLabel>
                    <Select
                      labelId="inputlabel"
                      id="inputlabel"
                      value={botLogChannel}
                      onChange={(e) => {setBotLogChannel(e.target.value);}}
                    >
                      <MenuItem value={'0'}>None</MenuItem>
                      {
                        guild.textChannels.map(function(chan, i) {
                          return <MenuItem value={chan.id} key={i}>{`#${chan.name}`}</MenuItem>;
                        })
                      }
                    </Select>
                  </FormControl>

                </CardContent>

                <CardActions>
                  <Button size="small" variant="contained" onClick={updateBotLogChannel}
                  className={styles.dcardUpdateButton}>
                    Update
                  </Button>
                </CardActions>
              </Card>
              
              {/* 
                Points log channel
              */}

              <Card className={styles.dcard} elevation={24}>
                
                <CardContent>
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Points log channel'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 12 }}>
                    {`current: ${getEntityNameOrNone(guild.textChannels, guildConfig!.pointlogchan, true)}`}
                  </Typography>

                  <FormControl variant="filled" sx={{ minWidth: '100%'}}>
                    <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select channel</InputLabel>
                    <Select
                      labelId='inputlabel'
                      id="inputlabel"
                      value={pointLogChannel}
                      onChange={(e) => {setPointLogChannel(e.target.value);}}
                    >
                      <MenuItem value={'0'}>None</MenuItem>
                      {
                        guild.textChannels.map(function(chan, i) {
                          return <MenuItem value={chan.id} key={i}>{`#${chan.name}`}</MenuItem>;
                        })
                      }
                    </Select>
                  </FormControl>

                </CardContent>

                <CardActions>
                  <Button size="small" variant="contained" onClick={updatePointLogChannel}
                  className={styles.dcardUpdateButton}>
                    Update
                  </Button>
                </CardActions>
              </Card>
              
              {/* 
                Moderator role
              */}

              <Card className={styles.dcard} elevation={24}>
                
                <CardContent>
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Moderator role'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 12 }}>
                    {`current: ${getEntityNameOrNone(guild.roles, guildConfig!.modrole)}`}
                  </Typography>

                  <FormControl variant="filled" sx={{ minWidth: '100%'}}>
                    <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select role</InputLabel>
                    <Select
                      labelId='inputlabel'
                      id="inputlabel"
                      value={modRole}
                      onChange={(e) => {setModRole(e.target.value);}}
                    >
                      <MenuItem value={'0'}>None</MenuItem>
                      {
                        guild.roles.map(function(role, i) {
                          if (role.name == '@everyone') {
                            return <MenuItem value={role.id} key={i}>{role.name}</MenuItem>;
                          }
                          return <MenuItem value={role.id} key={i}>{`@${role.name}`}</MenuItem>;
                        })
                      }
                    </Select>
                  </FormControl>

                </CardContent>

                <CardActions>
                  <Button size="small" variant="contained" onClick={updateModRole}
                  className={styles.dcardUpdateButton}>
                    Update
                  </Button>
                </CardActions>
              </Card>
              
              {/* 
                Point giver role
              */}

              <Card className={styles.dcard} elevation={24}>
                
                <CardContent>
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Point giver role'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 12 }}>
                    {`current: ${getEntityNameOrNone(guild.roles, guildConfig!.pointgiverrole)}`}
                  </Typography>

                  <FormControl variant="filled" sx={{ minWidth: '100%'}}>
                    <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select role</InputLabel>
                    <Select
                      labelId='inputlabel'
                      id="inputlabel"
                      value={pgRole}
                      onChange={(e) => {setPgRole(e.target.value);}}
                    >
                      <MenuItem value={'0'}>None</MenuItem>
                      {
                        guild.roles.map(function(role, i) {
                          if (role.name == '@everyone') {
                            return <MenuItem value={role.id} key={i}>{role.name}</MenuItem>;
                          }
                          return <MenuItem value={role.id} key={i}>{`@${role.name}`}</MenuItem>;
                        })
                      }
                    </Select>
                  </FormControl>

                </CardContent>

                <CardActions>
                  <Button size="small" variant="contained" onClick={updatePointGiverRole}
                  className={styles.dcardUpdateButton}>
                    Update
                  </Button>
                </CardActions>
              </Card>

              {/* 
                Role on point
              */}

              <Card sx={{ width: 275, minHeight: 195, maxHeight: 460, overflowY: 'scroll' }} elevation={24}>
                <CardContent>
                  
                  <Typography variant="h5" className={styles.dcardTitle}>
                    {'Reward roles'}
                  </Typography>
                  <Typography sx={{ mb: 1.5, fontSize: 11 }}>
                    {'Role rewarded when a member reaches specified points. [ When updated the bot cannot \
                      update members roles until said member reaches a role reward ]'}
                  </Typography>
                  <div>
                    {
                      roproles.sort((a, b) => parseInt(a.points) - parseInt(b.points)).map(function(roprole, i) {
                        return (
                          <div key={i} className={styles.dcardRoprolesCardRoleCard}>
                            <Typography sx={{ fontSize: 13, mb: 1 }}>
                              {`Points: ${roprole.points}`}
                            </Typography>
                            <Typography sx={{ fontSize: 13, mb: 1 }}>
                              {`Assigned role: @${guild.roles.find(_role=>_role.id==roprole.id)!.name}`}
                            </Typography>
                            <div style={{marginLeft: -6}}>
                              <Button size="small" variant="contained"
                                className={styles.dcardSmallButton}
                                onClick={() => {setCurrentSelectedRoprole(roprole);handleRoproleDialogEditOpen();}}
                              >
                                Edit
                              </Button>
                              <Button size="small" variant="contained" sx={{marginLeft: -1}}
                                className={styles.dcardSmallButton}
                                onClick={() => {setCurrentToDelRoproleIndex(i);handleDelRoproleDialogOpen();}}
                              >
                                Delete
                              </Button>
                            </div>
                          </div>
                        );
                      })
                    }

                    <Button size="small" variant="contained" sx={{marginLeft: -1.7}} 
                      className={styles.dcardSmallButton}
                      onClick={handleRoproleDialogCreateOpen}
                    >
                      New reward role
                    </Button>
                  </div>

                </CardContent>
              </Card>

              {/* Sleeper components */}
              <RewardRoleDialog 
                guild={guild} 
                roproles={roproles} 
                dialogOpen={roproleDialogCreateOpen} 
                dialogClose={handleRoproleDialogCreateClose}
                setRoproles={setRoproles} 
              />
              <RewardRoleDialog 
                guild={guild} 
                roprole={currentSelectedRoprole}
                roproles={roproles} 
                dialogOpen={roproleDialogEditOpen}
                dialogClose={handleRoproleDialogEditClose}
                setRoproles={setRoproles}
              />
              <RewardRoleDelDialog 
                guild={guild} 
                dialogOpen={delRoproleDialogOpen}
                dialogClose={handleDelRoproleDialogClose}
                toDelRoproleIndex={currentToDelRoproleIndex}
                roproles={roproles}
                setRoproles={setRoproles}
              />
              <EmbedDialog 
                dialogOpen={embedDialogOpen} 
                dialogClose={handleEmbedDialogClose} 
                guild={guild} 
              />
              <DangerZoneOptionsDialog 
                dialogOpen={dgzoneDialogOpen}
                dialogClose={handleDgzoneDialogClose}
                guild={guild}
                fetchGuildInfo={fetchGuildInfo}
              />
              <EditLeaderboard 
                guild={guild}
                dialogOpen={editLbDialogOpen}
                dialogClose={handleEditLbDialogClose}
              />
              <CleanLeaderboardDialog 
                guild={guild}
                dialogOpen={cleanLeaderboardDialogOpen}
                dialogClose={handleCleanLeaderboardDialogClose}
              />

            </div>

          : <FullLoadingScreen/>
        }
        
      </Box>
    </Layout>
  );
}