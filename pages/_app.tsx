import * as React from 'react';
import { SnackbarProvider } from 'notistack';
import { ThemeProvider } from '@mui/material';
import theme from '../util_client/mui_theme';
import createEmotionCache from '../util_client/create_emotion_cache';
import { CacheProvider } from '@emotion/react';
import PropTypes from 'prop-types';
import '../styles/globals.css';

// Client-side cache, shared for the whole session of the user in the browser.
const clientSideEmotionCache = createEmotionCache();

export default function MyApp(props: any) {
  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props;

  return (
    <CacheProvider value={emotionCache}>
      <ThemeProvider theme={theme}>
        <SnackbarProvider maxSnack={5}>
          <Component {...pageProps} />
        </SnackbarProvider>
      </ThemeProvider>
    </CacheProvider>
  );
}

MyApp.propTypes = {
  Component: PropTypes.elementType.isRequired,
  emotionCache: PropTypes.object,
  pageProps: PropTypes.object.isRequired,
};