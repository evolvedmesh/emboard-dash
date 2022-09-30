import { Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, 
  InputLabel, MenuItem, Select, TextField, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';
import muiTheme from '../../util_client/mui_theme';
import { isMobile } from 'react-device-detect';
import { backendDashboardReqStr, rpostHttp } from '../../util_client/utils_client';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';
import { useSnackbar } from 'notistack';

const colorPrimary = muiTheme.palette.text.primary;

interface _P {
  dialogOpen: boolean
  dialogClose(): void
  guild: EmboardGuild
}

export default function EmbedDialog(props: _P) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const { dialogOpen, dialogClose, guild } = props;

  const [totalCharacters, setTotalCharacters] = useState(0);

  const [title, setTitle] = useState('');
  const [titleUrl, setTitleUrl] = useState('');
  const [desc, setDesc] = useState('');
  const [fields, setFields] = useState<EmbedField[]>([]);
  const [color, setColor] = useState('#5700ad');
  const [thumbnail, setThumbnail] = useState('');
  const [image, setImage] = useState('');
  const [footerText, setFooterText] = useState('');
  const [channel, setChannel] = useState('');

  function determineTotalCharacters() {
    let chars = 0;
    chars += title.length + desc.length + footerText.length;

    for (let i = 0; i < fields.length; i++) {
      chars += fields[i].name.length + fields[i].value.length;
    }

    return chars;
  }

  const totalCharColor = totalCharacters > 6000 ? 'red' : 'white';

  function addField() {
    if (fields.length >= 25) return;
    setFields(fields.concat({inline: false, name: '', value: ''}));
  }
  function removeField(i: number) {
    const arr = [...fields];
    arr.splice(i, 1);
    setFields(arr);
  }
  function editFieldName(i: number, name: string) {
    const arr = [...fields];
    arr[i].name = name;
    setFields(arr);
  }
  function editFieldValue(i: number, value: string) {
    const arr = [...fields];
    arr[i].value = value;
    setFields(arr);
  }
  function editFieldInline(i: number, inline: boolean) {
    const arr = [...fields];
    arr[i].inline = inline;
    setFields(arr);
  }

  function resetEmbedValues() {
    setTitle('');
    setTitleUrl('');
    setDesc('');
    setFields([]);
    setColor('#5700ad');
    setThumbnail('');
    setImage('');
    setFooterText('');
    setChannel('');
  }

  function dialogCloseActions() {
    dialogClose();
    resetEmbedValues();
  }

  async function sendEmbed() {
    // checks
    if (totalCharacters > 6000) {
      sendErrorMsg(400, {enqueueSnackbar, closeSnackbar}, 
        false, false, 'Cannot send! Total above 6k characters!');
      return;
    }
    if (channel.trim() === '') {
      sendErrorMsg(400, {enqueueSnackbar, closeSnackbar}, 
        false, false, 'Cannot send! Please pick a channel to send!');
      return;
    }
    if (title.trim() === '' && desc.trim() === '') {
      sendErrorMsg(400, {enqueueSnackbar, closeSnackbar}, 
        false, false, 'Cannot send! Either title or description must be filled!');
      return;
    }

    const res = await rpostHttp(
      backendDashboardReqStr('/edit/send_embed'),
      {},
      {
        guildId: guild.id,
        channelId: channel,
        payload: {
          title: title,
          url: titleUrl,
          description: desc,
          color: color,
          thumbnail: {
            url: thumbnail
          },
          image: {
            url: image
          },
          fields: fields
        }
      }
    );
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
      console.log(res);
    } else {
      sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Embed sent!');
    }
  }

  useEffect(function() {
    setTotalCharacters(determineTotalCharacters());
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, desc, fields, footerText]);

  return (
    <Dialog open={dialogOpen} onClose={dialogCloseActions}>
      <DialogTitle>Send embed</DialogTitle>

      <DialogContent>

        <Typography gutterBottom sx={{fontSize: 13, mb: 2}}>
          Note: Total embed character limit is set at 6000 characters by discord! <br/>
          <p style={{color: totalCharColor}}>{totalCharacters}</p>
        </Typography>

        <TextField 
          label="Enter title"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          value={title}
          onInput={(e:any) => {setTitle(e.target.value);}}
          size="small"
          inputProps={{maxLength: 256}}
          multiline
        />
        <TextField 
          label="Enter title url"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          value={titleUrl}
          onInput={(e:any) => {setTitleUrl(e.target.value);}}
          size="small"
        />

        <TextField 
          label="Enter description"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 3, mt: 1, width: '100%'}} 
          focused
          value={desc}
          onInput={(e:any) => {setDesc(e.target.value);}}
          size="small"
          inputProps={{maxLength: 4096}}
          multiline
        />

        <TextField 
          label="Enter thumnail image url"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          value={thumbnail}
          onInput={(e:any) => {setThumbnail(e.target.value);}}
          size="small"
        />

        <TextField 
          label="Enter embed image url"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 3, mt: 1, width: '100%'}} 
          focused
          value={image}
          onInput={(e:any) => {setImage(e.target.value);}}
          size="small"
        />

        <TextField 
          label="Enter footer text"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 3, mt: 1, width: '100%'}} 
          focused
          value={footerText}
          onInput={(e:any) => {setFooterText(e.target.value);}}
          size="small"
          inputProps={{maxLength: 2048}}
          multiline
        />

        <Typography gutterBottom>Fields</Typography>
        
        {
          fields.map(function(_field, i) {
            return (
              <div key={i} className={styles.embedFieldCard} style={{marginTop: 5}}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={fields[i].inline}
                      onChange={(v)=>{editFieldInline(i, v.target.checked);}}
                      name="Inline"
                      color="primary"
                      sx={{color: '#bdbdbd', ml: 0.6}}
                    />
                  }
                  label="Inline"
                />
                <Button size="small" variant="contained"
                  className={styles.dcardSmallButton}
                  onClick={() => {removeField(i);}}
                  sx={{float: 'right', mt: 1, mr: -0.5}}
                >
                  Remove field
                </Button>
                <TextField
                  label="Enter field name"
                  variant="outlined" 
                  sx={{input:{color:'white'}, mb: 1, mt: 1, ml: 0.6, width: '98%'}} 
                  focused
                  value={fields[i].name}
                  onInput={(e:any) => {editFieldName(i, e.target.value);}}
                  size="small"
                  inputProps={{maxLength: 256}}
                />
                <TextField
                  label="Enter field description"
                  variant="outlined" 
                  sx={{input:{color:'white'}, mb: 1.5, mt: 1, ml: 0.6, width: '98%'}} 
                  focused
                  value={fields[i].value}
                  onInput={(e:any) => {editFieldValue(i, e.target.value);}}
                  size="small"
                  inputProps={{maxLength: 1024}}
                  multiline
                />
              </div>
            );
          })
        }
      
        <Button size="small" variant="contained" sx={{marginLeft: -1.3, mt: 1}} 
          className={styles.dcardSmallButton}
          onClick={addField}
        >
          Add field
        </Button>
        
        <Typography sx={{mt: 2}} gutterBottom>Embed color</Typography>
        <HexColorPicker color={color} onChange={setColor} />

        {
          isMobile ? 
          <FormControl variant="filled" sx={{ mt: 3, width: '100%'}}>
            <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select channel</InputLabel>
            <Select
              labelId="inputlabel"
              id="inputlabel"
              value={channel}
              onChange={(e) => {setChannel(e.target.value);}}
              variant="standard"
            >
              {
                guild.textChannels.map(function(chan, i) {
                  return <MenuItem value={chan.id} key={i}>{`#${chan.name}`}</MenuItem>;
                })
              }
            </Select>
          </FormControl> : null
        }

      </DialogContent>

      <DialogActions sx={{mr: 2, mb: 1}}>
        {
          !isMobile ? 
          <FormControl variant="filled" sx={{ position: 'absolute', left: 20, bottom: 23, width: '40%'}}>
            <InputLabel id="inputlabel" sx={{ color: colorPrimary }}>Select channel</InputLabel>
            <Select
              labelId="inputlabel"
              id="inputlabel"
              value={channel}
              onChange={(e) => {setChannel(e.target.value);}}
              size="small"
              variant="filled"
            >
              {
                guild.textChannels.map(function(chan, i) {
                  return <MenuItem value={chan.id} key={i}>{`#${chan.name}`}</MenuItem>;
                })
              }
            </Select>
          </FormControl> : null
        }
        <Button onClick={sendEmbed} variant="contained" className={styles.dcardUpdateButton}>
          Send
        </Button>
        <Button onClick={dialogCloseActions} variant="contained" className={styles.dcardUpdateButton}>
          Cancel
        </Button>
      </DialogActions>

    </Dialog>
  );
}
