import { createTheme } from '@mui/material/styles';


const theme = createTheme({
  typography: {
    fontFamily: 'Oxygen',
  },
  palette : {
    text: {
      primary: '#d9d9d9',
    },
    primary: {
      main: '#d9d9d9'
    },
    secondary: {
      main: '#1a1a1a'
    },
    background: {
      paper: "#1e1d29",
    },
    success: {
      main: '#3f8a53',
    },
  }
});
export default theme;