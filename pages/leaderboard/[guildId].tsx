import { AppBar, Toolbar, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import dashStyles from '../../styles/dashboard/dashboard.module.css';
import styles from '../../styles/leaderboard.module.css';
import MUIDataTable, { MUIDataTableOptions } from "mui-datatables";
import Head from 'next/head';

const muidtOptions: MUIDataTableOptions = {
  filter: false,
  filterType: 'dropdown',
  responsive: 'standard',
  elevation: 24,
  fixedHeader: true,
  selectableRowsHeader: false,
  selectableRowsHideCheckboxes: true,
};

const muidtColumns = [
  {name:"rank", label:"Rank"}, 
  {name:"username", label:"Username"}, 
  {name:"points", label:"Points", options: {sort: false}}, 
  {name:"discordId", label:"Discord ID"}
];

export default function Leaderboard() {

  const [domReady, setDomReady] = useState(false);
  const [lbGuild, setLbGuild] = useState<EmboardGuild|null>(null);
  const [lb, setLb] = useState<EmboardPointDoc[]>([]);

  async function getLb() {
    // TODO: api call
  }

  function getTable() {
    const arr: LeaderboardTableDataObject[] = [];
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
            {lbGuild ? '|' : null}
          </Typography>
          <Typography className={dashStyles.appbarSubtitle}>
            {lbGuild ? lbGuild.name : null}
          </Typography>

        </Toolbar>
      </AppBar>

      {
        domReady ? 

        <div className={styles.leaderboard}>
          <MUIDataTable
            title={''}
            data={getTable()}
            options={muidtOptions}
            columns={muidtColumns}
          /> 
        </div>
        
        : null
      }

    </div>
  );
}
