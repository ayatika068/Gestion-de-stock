import React, { useContext } from 'react'
import './Nav.css'
import { Typography } from '@mui/material'
import AdbIcon from '@mui/icons-material/Adb';
import { Link } from 'react-router';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PersonIcon from '@mui/icons-material/Person';
import CategoryIcon from '@mui/icons-material/Category';
import CookieIcon from '@mui/icons-material/Cookie';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PaidIcon from '@mui/icons-material/Paid';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { AuthContext } from '../../contexts/authContext';


const LeftNav = () => {

  const {user,permissions} = useContext(AuthContext);
  
  return (
    <div className="leftNav">
      <div className="lefNavContainer">
        <div className="logo">
          <AdbIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1 }} />
        <Typography
            variant="h6"
            noWrap
            component="a"
            href="#app-bar-with-responsive-menu"
            sx={{
              mr: 2,
              display: { xs: 'none', md: 'flex' },
              fontFamily: 'monospace',
              fontWeight: 700,
              letterSpacing: '.3rem',
              color: 'inherit',
              textDecoration: 'none',
            }}
          >
            STOCKY
          </Typography>
        </div>
        <Link className='leftNavLinkContainer' to="/"><DashboardIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Dashboard</p></Link>
        {user.role === "Admin" && (<Link className='leftNavLinkContainer' to="/agents"><PersonIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Agents</p></Link>)}
        {permissions.canReadProducts && (<Link className='leftNavLinkContainer' to="/articles"><CookieIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Articles</p></Link>)}
        {permissions.canReadCategories && (<Link className='leftNavLinkContainer' to="/categories"><CategoryIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Categories</p></Link>)}
        {permissions.canReadInvoices && (<Link className='leftNavLinkContainer' to="/factures"><ReceiptLongIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Factures</p></Link>)}
        <Link className='leftNavLinkContainer' to="/paiements"><PaidIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Paiements</p></Link>
        {permissions.canReadClients &&(<Link className='leftNavLinkContainer' to="/clients"><PeopleAltIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Clients</p></Link>)}
        {user.role === "Admin" && (<Link className='leftNavLinkContainer' to="/rapports"><AssessmentIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1,color:"white" }} /><p>Rapports</p></Link>)}
        </div>
    </div>
  )
} 

export default LeftNav