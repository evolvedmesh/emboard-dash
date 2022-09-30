import { Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography } from '@mui/material';
import { useSnackbar } from 'notistack';
import React, { useEffect, useState } from 'react';
import { backendDashboardReqStr, isNumeric, isSnowflake, rpatchHttp } from '../../util_client/utils_client';
import { sendErrorMsg, sendSuccessSnackMsg } from '../../util_client/utils_client_hooks';
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';

interface _P {
  guild: EmboardGuild
  dialogOpen: boolean
  dialogClose(): void
}

export default function EditLeaderboard(props: _P) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const { guild, dialogOpen, dialogClose } = props;

  const [stagedIds, setStagedIds] = useState<string[]>([]);
  const [isDiscordIDEntryFieldError, setIsDiscordIDEntryFieldError] = useState(false);
  const [discordIDEntryFieldErrorText, setDiscordIDEntryFieldErrorText] = useState('');
  const [isPointsToAddFieldError, setIsPointsToAddFieldError] = useState(false);
  const [pointsToAddFieldErrorText, setPointsToAddFieldErrorText] = useState('');
  const [idStagingBucket, setIdStagingBucket] = useState('');
  const [pointsToAddToStagedIds, setPointsToAddToStagedIds] = useState('');
  const [isPointsAdding, SetIsPointsAdding] = useState(false);

  async function addPointsToStaged() {
    if (!isPointsAdding) {
      SetIsPointsAdding(true);
      const res = await rpatchHttp(
        backendDashboardReqStr('/edit/leaderboard'),
        {},
        {
          guildId: guild.id,
          stagedIds: stagedIds,
          pointsToAdd: pointsToAddToStagedIds
        }
      );
      
      if (res.status !== 200) {
        sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
          true, true);
      } else {
        sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Added Points to users!');
        setStagedIds([]);
        setIsDiscordIDEntryFieldError(false);
        setDiscordIDEntryFieldErrorText('');
        setIsPointsToAddFieldError(false);
        setPointsToAddFieldErrorText('');
        setIdStagingBucket('');
        setPointsToAddToStagedIds('');
        dialogClose();
      }
      SetIsPointsAdding(false);
    }
  }
  
  function clearIdFromStaged(discordId: string) {
    setStagedIds(stagedIds.filter(v => v !== discordId));
  }

  function stageDiscordIds() {
    if (validateToStage(idStagingBucket.split(','))) {
      setStagedIds(idStagingBucket.split(',').map(v => v.trim()));
      setIdStagingBucket('');
    }
  }

  // validations

  function validateToStage(toStage: string[]): boolean {
    for (let i = 0; i < toStage.length; i++) {
      if (!isNumeric(toStage[i].trim())) {
        setIsDiscordIDEntryFieldError(true);
        setDiscordIDEntryFieldErrorText('Invalid discord ID detected!');
        return false;
      } else if (!isSnowflake(toStage[i].trim())) {
        setIsDiscordIDEntryFieldError(true);
        setDiscordIDEntryFieldErrorText('Invalid discord ID detected!');
        return false;
      }
    }
    return true;
  }

  function validateStagingBucket() {
    idStagingBucket.split(',').forEach(id => {
      if (!isNumeric(id.trim())) {
        setIsDiscordIDEntryFieldError(true);
        setDiscordIDEntryFieldErrorText('Invalid discord ID detected!');
        return;
      } else if (!isSnowflake(id.trim())) {
        setIsDiscordIDEntryFieldError(true);
        setDiscordIDEntryFieldErrorText('Invalid discord ID detected!');
        return;
      }
      setIsDiscordIDEntryFieldError(false);
      setDiscordIDEntryFieldErrorText('');
      return;
    });
  }

  function validatePointToAdd() {
    if (!isNumeric(pointsToAddToStagedIds)) {
      setIsPointsToAddFieldError(true);
      setPointsToAddFieldErrorText('Points can only contain numbers!');
      return;
    }
    setIsPointsToAddFieldError(false);
    setPointsToAddFieldErrorText('');
    return;
  }

  useEffect(function() {
    validatePointToAdd();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pointsToAddToStagedIds]);

  useEffect(function() {
    validateStagingBucket();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idStagingBucket]);

  return (
    <Dialog open={dialogOpen} onClose={dialogClose}>
      <DialogTitle>
        {'Edit Leaderboard'}
      </DialogTitle>

      <DialogContent>        

        <Typography gutterBottom sx={{fontSize: 13, mb: 2}}>
          {'Add discord IDs of the users to add points'}
        </Typography>

        <div style={{marginBottom: 17}}>
          {
            stagedIds.map(function(v, i) {
              return (
                <Chip 
                  variant='outlined' 
                  key={i} 
                  label={v} 
                  onDelete={()=>{clearIdFromStaged(v);}} 
                  sx={{mr: 1}}
                />
              );
            })
          }
        </div>

        <TextField 
          label="Enter points to add"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          size="small"
          value={pointsToAddToStagedIds}
          onInput={(e:any) => {setPointsToAddToStagedIds(e.target.value);}}
          error={isPointsToAddFieldError}
          helperText={pointsToAddFieldErrorText}
        />

        <TextField 
          label="Enter discord IDs (comma separated)"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          value={idStagingBucket}
          onInput={(e:any) => {setIdStagingBucket(e.target.value);}}
          error={isDiscordIDEntryFieldError}
          helperText={discordIDEntryFieldErrorText}
        />
        <Button size="small" variant="contained" sx={{marginLeft: -1.3, mt: 1}} 
          className={styles.dcardSmallButton}
          onClick={stageDiscordIds}
          disabled={isDiscordIDEntryFieldError}
        >
          {'Stage'}
        </Button>

      </DialogContent>

      <DialogActions>
        <Button 
          onClick={addPointsToStaged} 
          variant="contained" 
          className={styles.dcardUpdateButton} 
          disabled={stagedIds.length === 0 ? true : false}
        >
          {isPointsAdding ? 'Adding points...' : 
            (stagedIds.length === 0 ? 'Add points' : `Add points to ${stagedIds.length} users`)}
        </Button>
        <Button onClick={dialogClose} variant="contained" className={styles.dcardUpdateButton}>
          {'Cancel'}
        </Button>
      </DialogActions>

    </Dialog>
  );
}
