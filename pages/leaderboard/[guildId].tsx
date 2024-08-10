import { AppBar, Toolbar, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import dashStyles from '../../styles/dashboard/dashboard.module.css';
import styles from '../../styles/leaderboard.module.css';
import MUIDataTable, { MUIDataTableOptions } from "mui-datatables";
import Head from 'next/head';
import { backendDashboardReqStr, rgetHttp } from '../../util_client/utils_client';
import { sendErrorMsg } from '../../util_client/utils_client_hooks';
import { useSnackbar } from 'notistack';
import FullLoadingScreen from '../../components/FullLoadingScreen';

const muidtOptions: MUIDataTableOptions = {
  filter: false,
  filterType: 'dropdown',
  responsive: 'standard',
  elevation: 24,
  fixedHeader: true,
  selectableRowsHeader: false,
  selectableRowsHideCheckboxes: true,
  tableBodyHeight: '70vh'
};

const muidtColumns = [
  {name:"rank", label:"Rank"}, 
  {name:"username", label:"Username"}, 
  {name:"points", label:"Points", options: {sort: false}}, 
  {name:"discordId", label:"Discord ID"}
];

export default function Leaderboard() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [domReady, setDomReady] = useState(false);
  const [lbGuildName, setLbGuildName] = useState<string>('');
  const [lb, setLb] = useState<EmboardPointDoc[]>([]);
  const [isApiCallFinished, SetIsApiCallFinished] = useState(false);

  async function getLb() {
    SetIsApiCallFinished(false);
    const guildId = window.location.pathname.split('/').pop();
    const res = await rgetHttp<LeaderboardEndpoint>(
      backendDashboardReqStr(`/emboard_guild/leaderboard/${guildId}`)
    );
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true);
    } else {
      setLbGuildName(res.payload!.guildName);
      setLb(res.payload!.leaderboard);
    }
    SetIsApiCallFinished(true);
  }

  function getTable() {
    const arr: LeaderboardTableDataObject[] = [];
    if (lb === undefined) return [];
    for (let i = 0; i < lb.length; i++) {
      arr.push({
        rank: i + 1,
        username: lb[i].username,
        points: lb[i].points,
        discordId: lb[i].discordId
      });
    }
    return arr;
  }

  useEffect(function() {
    setDomReady(true);
    getLb();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={styles.leaderboardPageBody}>
      <Head>
        <title>{'Leaderboard'}</title>
        <link 
          rel="icon" 
          href="https://i.ibb.co/rGY17bG/evolvedmesh-transparent.png"/>
      </Head>
      <AppBar position="fixed" className={dashStyles.appbar}>
        <Toolbar>
          
          <Typography className={dashStyles.appbarTitle}>
            Leaderboard
          </Typography>
          <Typography className={dashStyles.appbarTitleSlash}>
            {lbGuildName == '' ? null : '|'}
          </Typography>
          <Typography className={dashStyles.appbarSubtitle}>
            {lbGuildName ? lbGuildName : null}
          </Typography>

        </Toolbar>
      </AppBar>

      {
        domReady ? 

        isApiCallFinished ? 

        <div className={styles.leaderboard}>
          <MUIDataTable
            title={lbGuildName === '' ? '' : lbGuildName}
            data={getTable()}
            options={muidtOptions}
            columns={muidtColumns}
          /> 
        </div>

        : <FullLoadingScreen/>

        : null
      }

    </div>
  );
}
