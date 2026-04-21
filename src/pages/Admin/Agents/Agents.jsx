import React, { useState, useEffect, useContext } from 'react';
import Container from '../../../components/container/Container';
import {Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Switch, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, FormControlLabel, Grid } from '@mui/material';
import { CheckCircle, Cancel } from '@mui/icons-material';
import { ref, get, update, set } from 'firebase/database';
import { rdb } from '../../../services/FirebaseConfig';
import { useNavigate } from 'react-router';
import Register from '../../Register/Register';
import "./Agents.css";
import { JsonApiInstance } from '../../../services/JsonApiInstance';
import EmailIcon from '@mui/icons-material/Email';
import { AuthContext } from '../../../contexts/authContext';


const Agent = ({ agent,handleOpenModal,handleOpenModifyAgent,openMessageBox }) =>{

  return(
    <TableRow key={agent.uid}>
                <TableCell>{agent.userName}</TableCell>
                <TableCell>{agent.email}</TableCell>
                <TableCell>{agent.role}</TableCell>
                <TableCell>{agent.adresse || "----------"}</TableCell>
                <TableCell>{agent.phone || "----------"}</TableCell>
                <TableCell sx={{display:"flex",gap:1}}>
                  <Button variant="outlined" onClick={() => openMessageBox(agent)}>
                    <EmailIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 0.5,color:"#1976d2",cursor:"pointer" }}/>
                  </Button>
                  <Button variant="outlined" onClick={() => handleOpenModal(agent)}>Permissions</Button>
                  <Button variant="contained" onClick={() => handleOpenModifyAgent(agent)}>Modifier</Button>
                  <Button variant="contained" color="error" onClick={() => handleOpenModal(agent)}>Supprimer</Button>
                </TableCell>
              </TableRow>
  );
}

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [open, setOpen] = useState(false);
  const [openAddAgent, setOpenAddAgent] = useState(false);
  const [openModifyAgent, setOpenModifyAgent] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [updatedSign, setUpdatedSign] = useState(false);
  const {user,openMessageBox} = useContext(AuthContext)  

  const fetchAgents = async () => {
      const usersRef = ref(rdb, 'users');
      const snapshot = await get(usersRef);
      if (snapshot.exists()) {
        const users = snapshot.val();
        const agentList = Object.values(users).filter(user => user.role === 'Agent');
        setAgents(agentList);
      }
    };


  const checkPermissionExistence = async (agent) => {
    const response = await JsonApiInstance.get(`/permissions?uid=${agent.uid}`);
    return response.data.length > 0;
  }

  const updatePermissions = async () => {
    const response = await JsonApiInstance.put(`/permissions/${selectedAgent.id}`, {
      uid: selectedAgent.uid,
      permissions: {
              canCreateProducts: selectedAgent.canCreateProducts,
              canReadProducts: selectedAgent.canReadProducts,
              canUpdateProducts: selectedAgent.canUpdateProducts,
              canDeleteProducts: selectedAgent.canDeleteProducts,
              canCreateCategories: selectedAgent.canCreateCategories,
              canReadCategories: selectedAgent.canReadCategories,
              canUpdateCategories: selectedAgent.canUpdateCategories,
              canDeleteCategories: selectedAgent.canDeleteCategories,
              canCreateInvoices: selectedAgent.canCreateInvoices,
              canReadInvoices: selectedAgent.canReadInvoices,
              canUpdateInvoices: selectedAgent.canUpdateInvoices,
              canDeleteInvoices: selectedAgent.canDeleteInvoices,
              canCreateClients: selectedAgent.canCreateClients,
              canReadClients: selectedAgent.canReadClients,
              canUpdateClients: selectedAgent.canUpdateClients,
              canDeleteClients: selectedAgent.canDeleteClients,
            }
    });
  }

  const savePermissions = async () => {
    const response = await JsonApiInstance.post(`/permissions`, {
      uid: selectedAgent.uid,
      permissions: {
              canCreateProducts: selectedAgent.canCreateProducts,
              canReadProducts: selectedAgent.canReadProducts,
              canUpdateProducts: selectedAgent.canUpdateProducts,
              canDeleteProducts: selectedAgent.canDeleteProducts,
              canCreateCategories: selectedAgent.canCreateCategories,
              canReadCategories: selectedAgent.canReadCategories,
              canUpdateCategories: selectedAgent.canUpdateCategories,
              canDeleteCategories: selectedAgent.canDeleteCategories,
              canCreateInvoices: selectedAgent.canCreateInvoices,
              canReadInvoices: selectedAgent.canReadInvoices,
              canUpdateInvoices: selectedAgent.canUpdateInvoices,
              canDeleteInvoices: selectedAgent.canDeleteInvoices,
              canCreateClients: selectedAgent.canCreateClients,
              canReadClients: selectedAgent.canReadClients,
              canUpdateClients: selectedAgent.canUpdateClients,
              canDeleteClients: selectedAgent.canDeleteClients,
              
            }
          });
  }


  const handleSavePermissions = async () => {
    if (await checkPermissionExistence(selectedAgent)) {
      await updatePermissions();
    }else{
      await savePermissions();
    }
      setAgents(agents.map(agent => agent.uid === selectedAgent.uid ? selectedAgent : agent));
      handleCloseModal();
  }



  const handleOpenModal = async (agent) => {
    const response = await JsonApiInstance.get(`/permissions?uid=${agent.uid}`);

    setSelectedAgent({ ...agent, ...response?.data[0]?.permissions, id: response?.data[0]?.id });
    setOpen(true);
  };

  const handleOpenModifyAgent= (agent) => {
    setSelectedAgent(agent);
    setOpenModifyAgent(true);
  }

  const handleCloseModal = () => {
    setOpen(false);
    setSelectedAgent(null);
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  useEffect(()=>{
    if(updatedSign){
      fetchAgents();
      setOpenModifyAgent(false);
      setUpdatedSign(false);
    }

  },[updatedSign]);

  return (
    <Container>
      <div className="dasboardAdmin">

      {openAddAgent && (
        <div className="addAgentModal">
          <button className="toggleAddAgentModal" onClick={() => setOpenAddAgent(false)}>x</button>
          <Register modify={false}/>
        </div>
      )}

      {openModifyAgent && (
        <div className="addAgentModal">
          <button className="toggleAddAgentModal" onClick={() => setOpenModifyAgent(false)}>x</button>
          <Register modify={true} agent={selectedAgent} setUpdatedSign={setUpdatedSign}/>
        </div>
      )}

      <Typography color='black' mt={2} mb={2} variant="h6" gutterBottom>Gestion des Agents</Typography>
      <div className="lineSeparator"></div>


      <Box mb={1} mt={5} sx={{display:"flex",gap:1}}>
        <Button variant="contained" onClick={() => setOpenAddAgent(!openAddAgent)}>Ajouter un Agent</Button>
      </Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Nom</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Telephone</TableCell>
              <TableCell>Adresse</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {agents.map(agent => (
              <Agent key={agent.uid} agent={agent} openMessageBox={()=> openMessageBox(agent)} handleOpenModal={() => handleOpenModal(agent)} handleOpenModifyAgent={() => handleOpenModifyAgent(agent)} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Dialog open={open} onClose={handleCloseModal} maxWidth="md" fullWidth>
        <DialogTitle>Les Permissions de {selectedAgent?.userName}</DialogTitle>
        <DialogContent>
          <Typography variant="h6">Articeles Permissions</Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canCreateProducts || false} onChange={(e) => setSelectedAgent({...selectedAgent, canCreateProducts: e.target.checked})} />} label="Create" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canReadProducts || false} onChange={(e) => setSelectedAgent({...selectedAgent, canReadProducts: e.target.checked})} />} label="Read" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canUpdateProducts || false} onChange={(e) => setSelectedAgent({...selectedAgent, canUpdateProducts: e.target.checked})} />} label="Update" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canDeleteProducts || false} onChange={(e) => setSelectedAgent({...selectedAgent, canDeleteProducts: e.target.checked})} />} label="Delete" /></Grid>
          </Grid>
          <Typography variant="h6" sx={{ mt: 2 }}>Categories Permissions</Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canCreateCategories || false} onChange={(e) => setSelectedAgent({...selectedAgent, canCreateCategories: e.target.checked})} />} label="Create" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canReadCategories || false} onChange={(e) => setSelectedAgent({...selectedAgent, canReadCategories: e.target.checked})} />} label="Read" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canUpdateCategories || false} onChange={(e) => setSelectedAgent({...selectedAgent, canUpdateCategories: e.target.checked})} />} label="Update" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canDeleteCategories || false} onChange={(e) => setSelectedAgent({...selectedAgent, canDeleteCategories: e.target.checked})} />} label="Delete" /></Grid>
          </Grid>
          <Typography variant="h6" sx={{ mt: 2 }}>Factures Permissions</Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canCreateInvoices || false} onChange={(e) => setSelectedAgent({...selectedAgent, canCreateInvoices: e.target.checked})} />} label="Create" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canReadInvoices || false} onChange={(e) => setSelectedAgent({...selectedAgent, canReadInvoices: e.target.checked})} />} label="Read" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canUpdateInvoices || false} onChange={(e) => setSelectedAgent({...selectedAgent, canUpdateInvoices: e.target.checked})} />} label="Update" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canDeleteInvoices || false} onChange={(e) => setSelectedAgent({...selectedAgent, canDeleteInvoices: e.target.checked})} />} label="Delete" /></Grid>
          </Grid>
          <Typography variant="h6" sx={{ mt: 2 }}>Clients Permissions</Typography>
          <Grid container spacing={2}>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canCreateClients || false} onChange={(e) => setSelectedAgent({...selectedAgent, canCreateClients: e.target.checked})} />} label="Create" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canReadClients || false} onChange={(e) => setSelectedAgent({...selectedAgent, canReadClients: e.target.checked})} />} label="Read" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canUpdateClients || false} onChange={(e) => setSelectedAgent({...selectedAgent, canUpdateClients: e.target.checked})} />} label="Update" /></Grid>
            <Grid item xs={3}><FormControlLabel control={<Switch checked={selectedAgent?.canDeleteClients || false} onChange={(e) => setSelectedAgent({...selectedAgent, canDeleteClients: e.target.checked})} />} label="Delete" /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions> 
          <Button onClick={handleCloseModal}>Cancel</Button>
          <Button onClick={handleSavePermissions}>Save</Button>
        </DialogActions>
      </Dialog>

       </div>
    </Container>
  )
}

export default Agents