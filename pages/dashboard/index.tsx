import { Fragment, useEffect, useState } from "react";
import NotLoggedIn from "../../components/NotLoggedIn";
import { backendAuthReqStr, 
  backendDashboardReqStr, 
  getBackendUrl, rgetHttp } from "../../util_client/utils_client";
import { sendErrorMsg } from "../../util_client/utils_client_hooks";
import { useSnackbar } from "notistack";
import { currentPageDashboard, guildListFetchState, userGuilds, 
  userState } from "../../util_client/state_bucket";
import { useAtom } from "jotai";
import Layout from "./Layout";
import GuildList from "./GuildList";
import Head from "next/head";
import FullLoadingScreen from "../../components/FullLoadingScreen";

export default function DashboardIndex() {

  const { enqueueSnackbar, closeSnackbar } = useSnackbar();

  const [isUserFetchComplete, setIsUserFetchComplete] = useState(false);

  const [user, setUser] = useAtom(userState);
  const [, setGuilds] = useAtom(userGuilds);
  const [, setCurrentPage] = useAtom(currentPageDashboard);
  const [, setIsGuildsFetchComplete] = useAtom(guildListFetchState);

  async function getUser() {
    const res = await rgetHttp<User|null>(
        backendAuthReqStr('/discord/get_oauth_user'), undefined, {redirUnauthedRes: false});
    if (res.status == 401) {
      setIsUserFetchComplete(true);
    }
    else if (res.status == 200) {
      setUser(res.payload);
      setIsUserFetchComplete(true);
      await handleAccessToken();
    } else {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true, res.fatal!.message);
      setIsUserFetchComplete(true);
    }
  }

  async function guildsReq() {
    const res = await rgetHttp<PartialGuild[]>(
      backendDashboardReqStr('/mutual_guilds'),
      {emb_token: localStorage.getItem('accessToken')}
    );
    if (res.status == 200) {
      setIsGuildsFetchComplete(true);
      setGuilds(res.payload!);
    } else {
      setIsGuildsFetchComplete(true);
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true, res.fatal!.message);
    }
  }

  async function handleAccessToken() {
    const res = await rgetHttp<string|null>(
      backendAuthReqStr('/discord/handle_access_token'),
      {emb_token: localStorage.getItem('accessToken')}
    );
    if (res.status !== 200) {
      sendErrorMsg(res.status, {enqueueSnackbar, closeSnackbar}, 
        true, true, res.fatal!.message);
    } else {
      if (res.payload) {
        localStorage.setItem('accessToken', res.payload);
      }
      await guildsReq();
    }
    
  }

  useEffect(function() {
    getUser();
    setCurrentPage('select_server');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (isUserFetchComplete) {
    if (user) {
      return (
        <Layout>
          <GuildList/>
        </Layout>
      );
    } else {
      return (
        <Fragment>
          <Head>
            <title>{'Dashboard'}</title>
            <link 
              rel="icon" 
              href="https://i.ibb.co/rGY17bG/evolvedmesh-transparent.png"/>
          </Head>
          <NotLoggedIn bUrl={getBackendUrl()}/>
        </Fragment>
      );
    }
  } else {
    return <FullLoadingScreen/>;
  }
  
}