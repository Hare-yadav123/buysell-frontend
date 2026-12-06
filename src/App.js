import { useEffect,useRef } from 'react';
import {BrowserRouter,Router,Routes,Route,useLocation} from 'react-router-dom';
import {useMediaQuery,ThemeProvider} from '@mui/material';
import { createTheme} from '@mui/material/styles';
import { border, borderTop, Box, maxWidth, positions, width } from '@mui/system';
import { ToastContainer} from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
// import './App.css';

import Navbar from './components/Layout/Navbar.jsx';
import Dashboard from './components/Dashboard/Dashboard.jsx';
import Login from './components/Login/Login.jsx';
import Registration from './components/Login/Registration.jsx';
import Market_Layout from './components/Services/Market/Market_Layout.jsx';
import Strategy from './components/Services/strategy/Strategy_service.jsx';
import Order from './components/Services/order/Order_service.jsx';
const theme = createTheme();

function ScrollNavigationOnTop(){
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location])

  return null;
}

function App() {
  const ref = useRef(null);
  const isMobile = useMediaQuery("(max-width:600)")

  return (
   <ThemeProvider theme={theme}>
    <BrowserRouter>
    <ScrollNavigationOnTop />
    <Box
    sx={{
      minHeight:'100vh',
      display:'flex',
      flexDirection:'column',
    }}
    >
      <Navbar
      useref = {ref}
      sx={{
        pt:isMobile ? "5px":0,
        positions:isMobile ? "fixed":"sticky",
        top:isMobile ? 0:0,
        width:'100%',
        zIndex:1200,
        backgroundColor:'black',
        borderTop:isMobile ? '1px solid #cccc':'none',
      }}
      />
      <Box sx={{flexGrow:1, paddingTop:isMobile ? '70px':'0px'}}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Registration />} />
          <Route path="/market" element={<Market_Layout />} />
          <Route path="/strategy" element={<Strategy />} />
          <Route path="/orders" element={<Order />} />
        </Routes>
      </Box>
    </Box>
    </BrowserRouter>

    {/* footer page */}
    {/* <Footer /> */}

    <ToastContainer 
    toastClassName="custom-progress"
    progressClassName="custom-progress-bar"
    position="top-right"
    autoClose={1000}
    hideProgressBar={true}
    />
   </ThemeProvider>
  );
}

export default App;
