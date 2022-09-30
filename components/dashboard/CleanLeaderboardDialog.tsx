import React, { useState } from 'react';
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';
import { useSnackbar } from 'notistack';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';
import { backendDashboardReqStr, rpatchHttp } from '../../util_client/utils_client';

interface _P {
  guild: EmboardGuild
  dialogOpen: boolean
  dialogClose(): void
}

export default function CleanLeaderboardDialog(props: _P) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const { guild, dialogOpen, dialogClose } = props;

  const [isCleaning, SetIsCleaning] = useState(false);

  async function cleanLeaderboard() {
    if (!isCleaning) {
      SetIsCleaning(true);
      const res = await rpatchHttp(
        backendDashboardReqStr('/edit/clean_leaderboard'),
        {},
        {guildId: guild.id}
      );
      if (res.status !== 200) {
        sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
          true, true);
      } else {
        sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Cleaned!');
      }
      SetIsCleaning(false);
      dialogClose();
    }
  }

  return (
    <Dialog open={dialogOpen} onClose={dialogClose}>
      <DialogTitle>
        {'Are you sure you want to clean leaderboard ?'}
      </DialogTitle>
      <DialogContent>
        <Typography>
          {`This action will remove points from all users who do not exist in the server 
          and will no longer appear on the leaderboard`}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={cleanLeaderboard} variant="contained" className={styles.dcardUpdateButton}>
          {isCleaning ? 'Cleaning...' : 'Yes'}
        </Button>
        <Button onClick={dialogClose} variant="contained" className={styles.dcardUpdateButton}>No</Button>
      </DialogActions>
    </Dialog>
  );
}
