import uniqid from 'uniqid';
import { OptionsObject, SnackbarAction, SnackbarKey, 
  SnackbarMessage } from 'notistack';
import SnackbarCloseButton from '../components/SnackBarCloseButton';

interface SnackbarHook {
  enqueueSnackbar: (
    message: SnackbarMessage, options?: OptionsObject | undefined
  ) => SnackbarKey
  closeSnackbar: (key?: SnackbarKey | undefined) => void
}

export function sendErrorMsg(
  statusCode: number,
  snackbarHook: SnackbarHook,
  persist: boolean,
  isFatal: boolean,
  message?: string
) 
{
  if (statusCode == 401) return;
  function action(key: string) {
    return (
      <SnackbarCloseButton 
        ukey={key} 
        closeSnackbar={snackbarHook.closeSnackbar} 
      />
    );
  }
  var msg = 
    isFatal ? `Fatal error | code:${statusCode}` : `${message}`;
  if (statusCode === 0) {
    msg = message!;
  }
  snackbarHook.enqueueSnackbar(msg, 
    {
      variant: 'error',
      persist: persist,
      key: persist ? uniqid() : undefined,
      action: persist ? (action as SnackbarAction) : undefined
    }
  );
}

export function sendSuccessSnackMsg(
  snackbarHook: SnackbarHook,
  persist: boolean,
  message?: string,
  info?: boolean
) 
{
  function action(key: string) {
    return (
      <SnackbarCloseButton 
        ukey={key} 
        closeSnackbar={snackbarHook.closeSnackbar} 
      />
    );
  }
  snackbarHook.enqueueSnackbar(message, 
    {
      variant: info ? 'info' : 'success',
      persist: persist,
      key: persist ? uniqid() : undefined,
      action: persist ? (action as SnackbarAction) : undefined
    }
  );
}