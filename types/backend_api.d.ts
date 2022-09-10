interface GuildEndpoint {
  guildInfo: EmboardGuild
  guildConfig: GuildConfigDoc
}

interface LeaderboardEndpoint {
  guildName: string
  leaderboard: Array<EmboardPointDoc>
}

/**
 * POST ENDPOINTS
 */
/** */
interface EditEndpointBody {
  guildId: string
}

interface BanOnWarnEndpointBody extends EditEndpointBody {
  amount: number
}

interface XLogChannelEndpointBody extends EditEndpointBody {
  channelId: string
}

interface XEditRoleEndpointBody extends EditEndpointBody {
  roleId: string
}

interface EditLeaderboardEndpointBody extends EditEndpointBody {
  pointsToAdd: string
  stagedIds: string[]
}

interface SendEmbedEndpointBody extends EditEndpointBody {
  guildId: string
  channelId: string
  payload: EmboardEmbed
}

interface RoleOnPointEndpointBody extends EditEndpointBody {
  payload: Array<Roprole>
}