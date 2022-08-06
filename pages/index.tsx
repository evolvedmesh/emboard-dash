import { Button, Typography } from '@mui/material';
import Head from 'next/head';
import { Fragment } from 'react';
import styles from '../styles/home.module.css';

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
          <Button className="neonButton">{"GET PREMIUM"}</Button>
          <Button 
            className="neonButton" 
            style={{top: -150, marginLeft: 230}}
          >
            {"DOCS"}
          </Button>
        </div>
      </div>

    </Fragment>
  );
}
