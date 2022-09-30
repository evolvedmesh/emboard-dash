import { CircularProgress } from '@mui/material';
import { useAtom } from 'jotai';
import React from 'react';
import { guildListFetchState, userGuilds } from '../../util_client/state_bucket';
import styles from '../../styles/dashboard/dashboard.module.css';
import NoGuildsResponse from '../../components/dashboard/NoGuildsResponse';
import GuildCard from '../../components/dashboard/GuildCard';

export default function GuildList() {
  
  const [guilds] = useAtom(userGuilds);
  const [isGuildsFetchComplete] = useAtom(guildListFetchState);

  return (
    <div className={styles.guildList}>
      {
        !isGuildsFetchComplete
        ? <CircularProgress className={styles.guildListLoadingIcon} />
        : (guilds.length == 0)
        ? <NoGuildsResponse/>
        : guilds.map(function(guild, i) {
            return <GuildCard key={i} guild={guild}/>;
          })
      }
    </div>
  );
}
