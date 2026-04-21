import React, { useState, useEffect } from "react";
import {
  Paper, Table, TableBody, TableCell, TableContainer, TableHead, 
  TableRow, TablePagination, IconButton, Typography, Box,
  Button, Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions,
  LinearProgress
} from "@mui/material";
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from "@mui/icons-material";
import { getClientsRealtime, deleteClient } from "../../../services/clientService";
import ClientForm from "./ClientForm";

const ClientsList = ({ searchTerm = "",permissions }) => {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  
  // Modals
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [clientToEdit, setClientToEdit] = useState(null);
  
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Charger les données
  useEffect(() => {
    const unsubscribe = getClientsRealtime((data, err) => {
      if (err) {
        setError("Erreur de chargement des clients");
      } else {
        setClients(data || []);
      }
      setLoading(false);
    });
    return () => unsubscribe && unsubscribe();
  }, []);



  const handleEditClick = (client) => {
    setClientToEdit(client);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (client) => {
    setClientToDelete(client);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!clientToDelete) return;
    setIsDeleting(true);
    try {
      await deleteClient(clientToDelete.id_client);
      setDeleteDialogOpen(false);
      setClientToDelete(null);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la suppression");
    } finally {
      setIsDeleting(false);
    }
  };


  const filteredClients = clients.filter(c => 
    c.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.tel?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.adresse?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <Box sx={{ width: '100%', mt: 4 }}><LinearProgress /></Box>;
  if (error) return <Typography color="error" align="center" mt={4}>{error}</Typography>;

  return (
    <Box>
      <Paper sx={{ width: "100%", overflow: "hidden", boxShadow: 3 }}>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell><strong>#</strong></TableCell>
                <TableCell><strong>Nom</strong></TableCell>
                <TableCell><strong>Email</strong></TableCell>
                <TableCell><strong>Téléphone</strong></TableCell>
                <TableCell><strong>Adresse</strong></TableCell>
                <TableCell align="center"><strong>Actions</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(!filteredClients || filteredClients.length === 0) ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography variant="h6" color="textSecondary">
                      Aucun client trouvé.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredClients

                  .map((row,index) => (
                    <TableRow hover key={row.id_client}>
                      <TableCell>
                        <Typography variant="body2" color="textSecondary">
                          {index + 1}
                        </Typography>
                      </TableCell>
                      <TableCell>{row.nom}</TableCell>
                      <TableCell>{row.email}</TableCell>
                      <TableCell>{row.tel}</TableCell>
                      <TableCell>{row.adresse}</TableCell>
                      <TableCell align="center">
                        {permissions?.canUpdateClients && (<IconButton 
                          color="primary" 
                          onClick={() => handleEditClick(row)}
                          size="small"
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>)}

                        {permissions?.canDeleteClients && (<IconButton 
                          color="error" 
                          onClick={() => handleDeleteClick(row)}
                          size="small"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>)}
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        

        {editModalOpen && (
          <ClientForm 
            open={editModalOpen} 
            handleClose={() => {
              setEditModalOpen(false);
              setClientToEdit(null);
            }}
            clientToEdit={clientToEdit}
          />
        )}

        <Dialog open={deleteDialogOpen} onClose={!isDeleting ? () => setDeleteDialogOpen(false) : null}>
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Voulez-vous vraiment supprimer le client <strong>{clientToDelete?.nom}</strong> ?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>Annuler</Button>
            <Button onClick={confirmDelete} color="error" autoFocus disabled={isDeleting}>
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </DialogActions>
        </Dialog>
      </Paper>
    </Box>
  );
};

export default ClientsList;
