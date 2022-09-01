type Collection = import('mongoose').Collection;

type CssStyleContainer = Record<string, React.CSSProperties>;

type AccessTokenJWT = {
  accessToken: string;
};

type AccessTokenBucketItem = {
  discordId: string;
  accessToken: string;
};

type EmboardServerError = {
  message: string;
};

type RGetResponse<T> = {
  status: number;
  payload: T | null;
  fatal: EmboardServerError | null;
};

type RGetOptions = {
  redirUnauthedRes?: boolean;
};

type ExpressLocals = {
  discordAuthCol: Collection;
  guildConfigCol: Collection;
  pointsCol: Collection;
  warningsCol: Collection;
};

type User = {
  discordId: string;
  username: string;
  email: string;
  avatar: string;
  lastLogin: Date;
  guilds: Array<string>;
  accessToken: string | null;
};

type GuildConfigDoc = {
  _id: string;
  guildId: string;
  pointlogchan: string;
  botlogchan: string;
  banonwarns: number;
  pointgiverrole: string;
  modrole: string;
  roproles?: Roprole[];
};

type PartialGuild = {
  id: string;
  name: string;
  icon: string;
  owner: boolean;
  permissions: number;
  features: string[];
};

type EmboardDiscordEntity = {
  id: string;
  name: string;
};

type EmboardTextChannel = EmboardDiscordEntity;
type EmboardVoiceChannel = EmboardDiscordEntity;
type EmboardRole = EmboardDiscordEntity;

type EmboardGuild = {
  id: string;
  name: string;
  icon: string;
  premiumSubscriptionCount: string;
  textChannels: EmboardTextChannel[];
  voiceChannels: EmboardVoiceChannel[];
  roles: EmboardRole[];
};

type EmboardPointDoc = {
  discordId: string;
  guildId: string;
  username: string;
  points: string;
};

type EmboardEmbed = {
  title: string | null,
  url: string | null,
  description: string | null,
  color: string | null,
  thumbnail: {
    url: string | null;
  },
  image: {
    url: string | null;
  },
  fields: Array<EmbedField>;
};

type EmbedField = {
  inline: boolean;
  name: string;
  value: string;
};

type Roprole = {
  id: string;
  points: string;
};

type LeaderboardTableDataObject = {
  rank: number;
  username: string;
  points: string;
  discordId: string;
};