import { BrowserRouter, Route, Routes } from "react-router";
import Login from "../pages/Login/Login";
import Register from "../pages/Register/Register";
import DashboardAdmin from "../pages/Admin/Dashboard/DashboardAdmin";
import DashboardAgent from "../pages/Agent/Dashboard/DashboardAgent";
import { useContext, useEffect } from "react";
import { AuthContext } from "../contexts/authContext";
import Nav from "../components/nav/Nav";
import Agents from "../pages/Admin/Agents/Agents";
import Categories from "../pages/Agent/Categories/Categories";
import Articles from "../pages/Agent/Articles/Articles";
import Factures from "../pages/Agent/Factures/Factures";
import ClientsPage from "../pages/Agent/Clients/ClientsPage";
import Rapport from "../pages/Agent/Rapports/Rapport";
import Paiements from "../pages/Agent/Paiements/Paiements";


const MainRoute = () => {
      const {user,permissions} = useContext(AuthContext);

    return(
        <BrowserRouter>
          
            {user?.uid && ( 
              <>              
              <Routes>
              {user?.role === "Admin" ? (
                <>
                <Route path="/*" element={<DashboardAdmin />} />
                <Route path="/dashboard" element={<DashboardAdmin />} />
                <Route path="/agents" element={<Agents />} />
                <Route path="/categories" element={<Categories permissions={permissions} />} />
                <Route path="/articles" element={<Articles permissions={permissions} />} />
                <Route path="/factures" element={<Factures permissions={permissions} />} />
                <Route path="/clients" element={<ClientsPage permissions={permissions} />} />
                <Route path="/paiements" element={<Paiements permissions={permissions} />} />
                <Route path="/rapports" element={<Rapport />} />
                </>
              ) : (
                <> 
                <Route path="/*" element={<DashboardAgent />} />
                <Route path="/dashboard" element={<DashboardAgent />} />
                {permissions.canReadCategories && (<Route path="/categories" element={<Categories permissions={permissions} />} />)}
                {permissions.canReadProducts && (<Route path="/articles" element={<Articles permissions={permissions} />} />)}
                {permissions.canReadInvoices && (<Route path="/factures" element={<Factures permissions={permissions} />} />)}
                <Route path="/paiements" element={<Paiements permissions={permissions} />} />
                <Route path="/clients" element={<ClientsPage permissions={permissions} />} />


                </>
              )}
              </Routes>
              </>
            )}
          

          
            {!user?.uid && (
              <Routes>
              <>
              <Route path="/" element={<Login/>} />
              <Route path="/login" element={<Login/>} />
              <Route path="/register" element={<Register/>} />
              </>
              </Routes>
            )}
          
        </BrowserRouter>
    )
}


export default MainRoute;