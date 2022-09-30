import { AppBar, Avatar, IconButton, Menu, MenuItem, Toolbar, 
  Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { useAtom } from 'jotai';
import { useSnackbar } from 'notistack';
import React, { useEffect, useState } from 'react';
import { logoutReq } from '../../util_client/client_requests';
import { currentPageDashboard, 
  sidebarOpen, 
  userState} from '../../util_client/state_bucket';
import { backendAuthReqStr, buildAvatarUrl, reqstr, rgetHttp } from '../../util_client/utils_client';
import styles from '../../styles/dashboard/dashboard.module.css';
import { sendErrorMsg } from '../../util_client/utils_client_hooks';
import { isMobile } from 'react-device-detect';
import Link from 'next/link';

export default function NavBar() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [user, setUser] = useAtom(userState);
  const [_currentPage,] = useAtom(currentPageDashboard);
  const [_sidebarOpen, setOpenSidebar] = useAtom(sidebarOpen);

  const [_menuAnchorEl, setMenuAnchorEl] = useState(null);

  function openMenuHandler(e: any) {
    setMenuAnchorEl(e.currentTarget);
  }

  async function getUser() {
    const res = await rgetHttp<User|null>(backendAuthReqStr('/discord/get_oauth_user'));
    if (res.status == 401) {}
    else if (res.status == 200) {
      setUser(res.payload);
    } else {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true, res.fatal!.message);
    }
  }

  useEffect(function() {
    getUser();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AppBar position="fixed" className={styles.appbar}>
      <Toolbar>
        {
          !isMobile ? null :
           
          (!_currentPage.startsWith('select_server')) ? 
          <IconButton
            size={isMobile ? 'large' : 'medium'}
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 1 }}
            onClick={() => {setOpenSidebar(!_sidebarOpen);}}
          >
            <MenuIcon/>
          </IconButton> : null
        }
        
        <Link href={reqstr('/dashboard')} passHref={true}>
          <Typography className={styles.appbarTitle} onClick={() => {}}>
            Dashboard
          </Typography>
        </Link>
        <Typography className={styles.appbarTitleSlash}>
          {_currentPage == '' ? null : '|'}
        </Typography>
        <Typography className={styles.appbarSubtitle}>
          {_currentPage}
        </Typography>

        <div className={styles.avatarContainer}>
          <IconButton
            aria-haspopup="true"
            onClick={openMenuHandler}
            color="primary"
            className={styles.userAvatar}
          >
            {
              user 
              ? <Avatar src={buildAvatarUrl(user.discordId, user.avatar)} /> 
              : null
            }
          </IconButton>
          <Menu
            id="menu-appbar"
            anchorEl={_menuAnchorEl}
            anchorOrigin={{vertical: 'top', horizontal: 'right'}}
            keepMounted
            transformOrigin={{vertical: 'top', horizontal: 'right'}}
            open={Boolean(_menuAnchorEl)}
            onClose={() => {setMenuAnchorEl(null);}}
          >
            <MenuItem 
              onClick={() => {logoutReq(enqueueSnackbar, closeSnackbar);}}
            >
              Logout
            </MenuItem>
          </Menu>
        </div>

      </Toolbar>
    </AppBar>
  );
}