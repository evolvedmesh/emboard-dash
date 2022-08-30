interface GuildEndpoint {
  guildInfo: EmboardGuild
  guildConfig: GuildConfigDoc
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