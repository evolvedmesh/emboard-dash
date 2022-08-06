import { Divider } from '@mui/material';
import React from 'react';

interface _P {
  marginTop?: number
  marginBottom?: number 
}
export default function CDivider({marginTop, marginBottom}: _P) {
  return <Divider sx={{
    backgroundColor: '#4f4f4f', 
    marginTop: marginTop ? marginTop : 0, 
    marginBottom: marginBottom ? marginBottom : 0
  }}/>;
}
