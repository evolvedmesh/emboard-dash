import { Button, Dialog, DialogActions, DialogTitle } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { Dispatch, SetStateAction } from 'react';
import { backendDashboardReqStr, rpostHttp } from '../../util_client/utils_client';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';

interface _P {
  guild: EmboardGuild
  dialogOpen: boolean
  dialogClose(): void
  toDelRoproleIndex: number|null
  roproles: Roprole[]
  setRoproles: Dispatch<SetStateAction<Roprole[]>>
}
export default function RewardRoleDelDialog(props: _P) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const { guild, dialogOpen, dialogClose, toDelRoproleIndex, roproles, setRoproles } = props;

  async function deleteRoprole() {
    const _arr = [...roproles];
    _arr.splice(toDelRoproleIndex!, 1);
    const res = await rpostHttp(
      backendDashboardReqStr('/edit/role_on_point'),
      {},
      {guildId: guild.id, payload: _arr}
    );
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
    }
    setRoproles(_arr);
    dialogClose();
  }

  return (
    <Dialog open={dialogOpen} onClose={dialogClose}>
      {
        (toDelRoproleIndex != null) ? 
        <div>
          <DialogTitle>
            {'Are you sure you want to delete this reward role ?'}
          </DialogTitle>
          <DialogActions>
            <Button onClick={deleteRoprole} variant="contained" className={styles.dcardUpdateButton}>Yes</Button>
            <Button onClick={dialogClose} variant="contained" className={styles.dcardUpdateButton}>No</Button>
          </DialogActions>
        </div>
        : null
      }
    </Dialog>
  );
}
