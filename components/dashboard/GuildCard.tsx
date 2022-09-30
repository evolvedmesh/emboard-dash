import { Box, Card, CardContent, CardMedia, 
  Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { IMG_NOT_FOUND } from '../../util_client/constants';
import { buildGuildIconUrl, reqstr } from '../../util_client/utils_client';
import styles from '../../styles/dashboard/guilds.dashboard.module.css';

interface _P {
  guild: PartialGuild
}

export default function GuildCard({guild}: _P) {
  return (
    <Link href={reqstr(`/dashboard/${guild.id}`)} passHref={true}>
      <Card
        elevation={12}
        className={styles.cardContainer}
      >
        <CardMedia
          component="img"
          sx={{ width: 70 }}
          image={buildGuildIconUrl(guild.id, guild.icon)}
          alt={IMG_NOT_FOUND}
        />
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <CardContent sx={{ flex: '1 0 auto' }}>
            <Typography className={styles.guildName}>{guild.name}</Typography>
          </CardContent>
        </Box>
      </Card>
    </Link>
  );
}


