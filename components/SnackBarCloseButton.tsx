import React from 'react';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { Button } from '@mui/material';
import { SnackbarKey } from 'notistack';

interface _P {
  ukey: string
  closeSnackbar: (key?: SnackbarKey | undefined) => void
}
export default function SnackBarCloseButton({ ukey, closeSnackbar }: _P) {
  return (
    <Button onClick={() => {closeSnackbar(ukey);}}>
      <CloseRoundedIcon/>
    </Button>
  );
}
