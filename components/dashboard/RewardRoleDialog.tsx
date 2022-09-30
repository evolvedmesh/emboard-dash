import { Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormHelperText, InputLabel, 
  MenuItem, Select, TextField } from "@mui/material";
import { useSnackbar } from "notistack";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import muiTheme from '../../util_client/mui_theme';
import { backendDashboardReqStr, rpostHttp } from "../../util_client/utils_client";
import { sendErrorMsg, sendSuccessSnackMsg } from "../../util_client/utils_client_hooks";
import styles from '../../styles/dashboard/edit_server.dashboard.module.css';

interface _P {
  guild: EmboardGuild
  roprole?: Roprole|null
  roproles: Roprole[]
  dialogOpen: boolean
  dialogClose(): void
  setRoproles: Dispatch<SetStateAction<Roprole[]>>
}
export default function RewardRoleDialog(props: _P) {
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const { guild, roprole, roproles, dialogOpen, dialogClose, setRoproles } = props;

  const [newPoints, setNewPoints] = useState<string>('');
  const [roleId, setRoleId] = useState<string>('');

  const [isPointsFieldError, setIsPointsFieldError] = useState(false);
  const [pointsFieldErrorText, setPointsFieldErrorText] = useState('');
  const [isRoleFieldError, setIsRoleFieldError] = useState(false);
  const [roleFieldErrorText, setRoleFieldErrorText] = useState('');

  function onCloseActions() {
    setNewPoints('');
    setRoleId('');
    dialogClose();
  }

  async function updateOrCreate() {
    if (!isPointsFieldError && !isRoleFieldError) {
      const samePointsMatch = roproles.find((rr) => rr.points === newPoints);
      if (samePointsMatch) {
        if (!(samePointsMatch.id === roprole?.id)) {
          setIsPointsFieldError(true);
          setPointsFieldErrorText(`Cannot ${roprole ? 'edit' : 'create'} a reward \
            role with the same points as another role`);
          return;
        }
      }
      if (roprole) {
        // update
        const el = roproles.findIndex((rr) => rr.id === roprole.id);
        const rrCopy = [...roproles];
        rrCopy[el] = {id: roleId, points: newPoints};
        const res = await rpostHttp(
          backendDashboardReqStr('/edit/role_on_point'),
          {},
          {guildId: guild.id, payload: rrCopy}
        );
        if (res.status !== 200) {
          sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
            true, true);
        } else {
          sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
        }
        setRoproles(rrCopy);
      } else {
        // create
        const newRopRoles = [...roproles, {id: roleId, points: newPoints}];
        const res = await rpostHttp(
          backendDashboardReqStr('/edit/role_on_point'),
          {},
          {guildId: guild.id, payload: newRopRoles}
        );
        if (res.status !== 200) {
          sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
            true, true);
        } else {
          sendSuccessSnackMsg({enqueueSnackbar, closeSnackbar}, false, 'Updated!');
        }
        setRoproles(newRopRoles);
      }
      onCloseActions();
    }
  }

  function validatePointsField() {
    if (newPoints === '') {
      setIsPointsFieldError(true);
      setPointsFieldErrorText('Points cannot be empty!');
      return;
    }
    if (!newPoints.match(/^\d+$/)) {
      setIsPointsFieldError(true);
      setPointsFieldErrorText('Points can only contain numbers!');
      return;
    }
    if (parseInt(newPoints) <= 0) {
      setIsPointsFieldError(true);
      setPointsFieldErrorText('Points cannot be less than or equal to 0');
      return;
    }
    setIsPointsFieldError(false);
    setPointsFieldErrorText('');
  }

  function validateRoleField() {
    if (roleId === '0' || roleId === null || roleId === '') {
      setIsRoleFieldError(true);
      setRoleFieldErrorText('Please select a role');
      return;
    }
    setIsRoleFieldError(false);
    setRoleFieldErrorText('');
  }

  useEffect(function() {
    validatePointsField();
    validateRoleField();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newPoints, roleId]);

  useEffect(function() {
    if (roprole) {
      setNewPoints(roprole.points);
      setRoleId(roprole.id);
    }
  }, [roprole]);

  return (
    <Dialog open={dialogOpen} onClose={onCloseActions}>
      <DialogTitle>
        {roprole ? 'Edit reward role' : 'Create new reward role'}
      </DialogTitle>

      <DialogContent>
        <TextField 
          label="Enter points"
          variant="outlined" 
          sx={{input:{color:'white'}, mb: 1, mt: 1, width: '100%'}} 
          focused
          value={newPoints}
          onInput={(e:any) => {setNewPoints(e.target.value);}}
          size="small"
          error={isPointsFieldError}
          helperText={pointsFieldErrorText}
        />
        <FormControl variant="filled" sx={{ minWidth: '100%'}}>
          <InputLabel id="inputlabel" sx={{ color: muiTheme.palette.text.primary }}>Select reward role</InputLabel>
          <Select
            labelId='inputlabel'
            id="inputlabel"
            value={roleId}
            onChange={(e) => {setRoleId(e.target.value);}}
            error={isRoleFieldError}
          >
            {
              guild.roles.map(function(role, i) {
                if (role.name === '@everyone') {
                  return null;
                }
                const _r = roproles.find((_role) => _role.id === role.id);
                if (_r) {
                  if (roprole) {
                    if (_r.id === roprole.id) {
                      return (
                        <MenuItem value={roprole.id} key={i}>
                          {`@${guild.roles.find((_p) => _p.id === roprole.id)!.name}`}
                        </MenuItem>
                      );
                    }
                  }
                  return null;
                }
                return <MenuItem value={role.id} key={i}>{`@${role.name}`}</MenuItem>;
              })
            }
          </Select>
          <FormHelperText sx={{color: '#ff5454'}}>{roleFieldErrorText}</FormHelperText>
        </FormControl>
      </DialogContent>
      <DialogActions>
        <Button onClick={updateOrCreate} variant="contained" className={styles.dcardUpdateButton}>
          {roprole ? 'update' : 'create'}
        </Button>
        <Button onClick={onCloseActions} variant="contained" className={styles.dcardUpdateButton}>
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
}