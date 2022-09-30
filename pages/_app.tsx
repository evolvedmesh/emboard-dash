import '../styles/globals.css';
import type { AppProps } from 'next/app';
import { SnackbarProvider } from 'notistack';
import { ThemeProvider } from '@mui/material';
import theme from '../util_client/mui_theme';

export default function MyApp({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider theme={theme}>
      <SnackbarProvider maxSnack={5}>
        <Component {...pageProps} />
      </SnackbarProvider>
    </ThemeProvider>
  );
}
