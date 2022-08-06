import { Button, Dialog, DialogActions, DialogTitle } from '@mui/material';
import React, { Dispatch, SetStateAction } from 'react';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';

interface _P {
  dialogOpen: boolean
  dialogClose(): void
  toDelRoproleIndex: number|null
  roproles: Roprole[]
  setRoproles: Dispatch<SetStateAction<Roprole[]>>
}
export default function RewardRoleDelDialog(props: _P) {
  const { dialogOpen, dialogClose, toDelRoproleIndex, roproles, setRoproles } = props;

  function deleteRoprole() {
    // TODO: api call
    const _arr = [...roproles];
    _arr.splice(toDelRoproleIndex!, 1);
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
