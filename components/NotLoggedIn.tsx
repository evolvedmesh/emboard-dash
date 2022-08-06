import React from 'react';
import { Button } from '@mui/material';

interface _P {
  bUrl: string
}
export default function NotLoggedIn({ bUrl }: _P) {
  return (
    <div style={{
      position: 'absolute',
      left: '50%',
      top: '50%',
      WebkitTransform: 'translate(-50%, -50%)',
      transform: 'translate(-50%, -50%)',
    }}> 
      <Button 
        className="neonButton"
        href={`${bUrl}/api/backend/auth/discord`}
        style={{marginTop: 20}}
      >
        {"LOGIN"}
      </Button>
    </div>
  );
}
