import React from 'react';
import { Backdrop, CircularProgress } from '@mui/material';

export default function FullLoadingScreen() {
  return (
    <div>
      <Backdrop style={{zIndex: 10000, color: '#fff'}} open={true}>
        <CircularProgress color="inherit" />
      </Backdrop>
    </div>
  );
}