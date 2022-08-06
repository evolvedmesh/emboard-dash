import { Dispatch, SetStateAction } from "react";
import { backendAuthReqStr, reqstr, rgetHttp } from "./utils_client";
import { sendErrorMsg } from "./utils_client_hooks";

export async function mutualGuildsEndpoint(
  setGuilds: Dispatch<SetStateAction<PartialGuild[]>>, 
  setIsGuildsFetchComplete: Dispatch<SetStateAction<boolean>>
) 
{
  const res = await rgetHttp<PartialGuild[]>(
    backendAuthReqStr('/discord/get_mutual_guilds')
  );
  if (res.status == 200) {
    setIsGuildsFetchComplete(true);
    setGuilds(res.payload!);
  } else {
    setIsGuildsFetchComplete(true);
    // TODO: error notification
  }
}

export async function logoutReq(enqueueSnackbar: any, closeSnackbar: any) {
  const res = await rgetHttp<null>(backendAuthReqStr('/discord/logout'));
  if (res.status !== 200) {
    sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, true, true, res.fatal!.message);
  } else {
    location.replace(reqstr('/dashboard'));
  }
}