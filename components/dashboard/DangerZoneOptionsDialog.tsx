import { Button, Card, Checkbox, Dialog, DialogContent, DialogTitle, FormControlLabel } from '@mui/material';
import React, { useState } from 'react';
import { useSnackbar } from 'notistack';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';
import { backendDashboardReqStr, rdeleteHttp } from '../../util_client/utils_client';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';

interface _P {
  dialogOpen: boolean
  dialogClose(): void
  guild?: EmboardGuild
  fetchGuildInfo(): void
}

export default function DangerZoneOptionsDialog(props: _P) {
  const { dialogOpen, dialogClose, guild, fetchGuildInfo } = props;

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [lbReset, setLbReset] = useState(false);
  const [settingsReset, setSettingsReset] = useState(false);
  const [resetAll, setResetAll] = useState(false);

  function turnOffAllCheckBoxes() {
    setLbReset(false);
    setSettingsReset(false);
    setResetAll(false);
  }

  async function resetLeaderboard() {
    const res = await rdeleteHttp(
      backendDashboardReqStr('/edit/danger_zone/reset/leaderboard'), {},
      {guildId: guild!.id}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Resetted Leaderboard!');
      dialogClose(); turnOffAllCheckBoxes();
    }
  }
  
  async function resetSettings() {
    const res = await rdeleteHttp(
      backendDashboardReqStr('/edit/danger_zone/reset/config'), {},
      {guildId: guild!.id}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Resetted Server Configuration!');
      dialogClose(); turnOffAllCheckBoxes();
    }
  }
  
  async function resetEverything() {
    const res = await rdeleteHttp(
      backendDashboardReqStr('/edit/danger_zone/reset/all'), {},
      {guildId: guild!.id}
    );
    
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      fetchGuildInfo();
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Resetted All Data!');
      dialogClose(); turnOffAllCheckBoxes();
    }
  }

  return (
    <Dialog open={dialogOpen} onClose={() => {dialogClose();turnOffAllCheckBoxes();}}>

      <DialogTitle>Dangerzone options</DialogTitle>

      <DialogContent>

        <Card elevation={24} sx={{padding: 1, mb:1}}>
          <FormControlLabel
            control={
              <Checkbox
                checked={lbReset}
                onChange={(e)=>{setLbReset(e.target.checked);}}
                name="checkbox"
                sx={{color: '#bdbdbd'}}
              />
            }
            label="Unlock button"
          />
          <Button onClick={resetLeaderboard} disabled={!lbReset} variant="contained" 
            className={styles.dcardUpdateButton}
          >
            Reset leaderboard
          </Button>
        </Card>

        <Card elevation={24} sx={{padding: 1, mb:1}}>
          <FormControlLabel
            control={
              <Checkbox
                checked={settingsReset}
                onChange={(e)=>{setSettingsReset(e.target.checked);}}
                name="checkbox"
                sx={{color: '#bdbdbd'}}
              />
            }
            label="Unlock button"
          />
          <Button onClick={resetSettings} disabled={!settingsReset} variant="contained" 
            className={styles.dcardUpdateButton}
          >
            Reset settings
          </Button>
        </Card>

        <Card elevation={24} sx={{padding: 1, mb:1}}>
          <FormControlLabel
            control={
              <Checkbox
                checked={resetAll}
                onChange={(e)=>{setResetAll(e.target.checked);}}
                name="checkbox"
                sx={{color: '#bdbdbd'}}
              />
            }
            label="Unlock button"
          />
          <Button onClick={resetEverything} variant="contained" disabled={!resetAll}
            className={styles.dcardUpdateButton}
          >
            Reset everything
          </Button>
        </Card>

      </DialogContent>

    </Dialog>
  );
}
