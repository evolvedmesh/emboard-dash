import { Button, Typography } from '@mui/material';
import Head from 'next/head';
import { Fragment } from 'react';
import styles from '../styles/home.module.css';

const inviteUrl = `https://discord.com/oauth2/authorize?client_id=668178702328266760
    &permissions=8&scope=bot%20applications.commands`;
const supportServerInviteUrl = `https://discord.gg/mpZY2Pz`;

export default function Home() {
  return (
    <Fragment>

      <Head>
        <title>{'EMBOARD'}</title>
        <meta name="description"
            content="Manage a leaderboard with ease in your discord server.
                Give and take points from users!"/>
        <link 
          rel="icon" 
          href="https://i.ibb.co/rGY17bG/evolvedmesh-transparent.png"/>
      </Head>
      
      <div className={styles.mainTitleContainer}>
        <Typography className={styles.mainTitle}>{"EMBOARD"}</Typography>
        <Typography className={styles.mainTitleShadow}>{"EMBOARD"}</Typography>

        <div className={styles.getPremium}>
          <Button className="neonButton" onClick={() => {window.open(inviteUrl);}}>
            {"Invite Bot"}
          </Button>
          <Button 
            className="neonButton"
            style={{marginLeft: 7}}
            onClick={() => {window.open(supportServerInviteUrl);}}
          >
            {"SUPPORT SERVER"}
          </Button>
          <Button 
            className="neonButton" 
            style={{top: -151.5, marginLeft: 315}}
            onClick={() => {window.open(window.location.origin + '/dashboard');}}
          >
            {"DASHBOARD"}
          </Button>
        </div>
      </div>

    </Fragment>
  );
}
