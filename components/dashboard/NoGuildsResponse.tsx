import { Typography } from '@mui/material';
import React from 'react';
import { EMBOARD_INV_URL } from '../../util_client/constants';

export default function NoGuildsResponse() {
  return (
    <Typography color={'text.primary'} align="center">
      <i>
        Very lonely innit.. <br/>
        <a  
          href={EMBOARD_INV_URL} 
          target="_blank" 
          rel="noopener noreferrer">
          Add emboard so you wont be alone
        </a>
      </i>
    </Typography>
  );
}
