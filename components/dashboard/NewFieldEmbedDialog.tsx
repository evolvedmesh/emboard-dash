import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import React, { Dispatch, SetStateAction, useState } from 'react';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';

interface _P {
  dialogOpen: boolean
  dialogClose(): void
  setFields: Dispatch<SetStateAction<EmbedField[]>>
}

export default function NewFieldEmbedDialog(props: _P) {
  const { dialogOpen, dialogClose } = props;

  const [title, setTitle] = useState('');
  const [titleFieldError, _setTitleFieldError] = useState(false);
  const [titleFieldErrorText, _setTitleFieldErrorText] = useState('');

  
  const [desc, setDesc] = useState('');
  const [descFieldError, _setDescFieldError] = useState(false);
  const [descFieldErrorText, _setDescFieldErrorText] = useState('');

  return (
    <Dialog open={dialogOpen} onClose={dialogClose}>
      <DialogTitle>Create embed field</DialogTitle>

      <DialogContent>
      <TextField
        label="Enter field title"
        variant="outlined" 
        sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
        focused
        value={title}
        onInput={(e:any) => {setTitle(e.target.value);}}
        size="small"
        error={titleFieldError}
        helperText={titleFieldErrorText}
      />
      <TextField
        label="Enter field description"
        variant="outlined" 
        sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
        focused
        value={desc}
        onInput={(e:any) => {setDesc(e.target.value);}}
        size="small"
        error={descFieldError}
        helperText={descFieldErrorText}
      />
      </DialogContent>

      <DialogActions sx={{mr: 2, mb: 1}}>
        <Button onClick={undefined} variant="contained" className={styles.dcardUpdateButton} >
          Create
        </Button>
        <Button onClick={dialogClose} variant="contained" className={styles.dcardUpdateButton}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
}
