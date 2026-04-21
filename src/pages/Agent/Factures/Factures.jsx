import React, { useContext, useEffect, useState } from 'react'
import Container from '../../../components/container/Container'
import {Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Switch, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, FormControlLabel, Grid, TextField, InputAdornment, CircularProgress, MenuItem, DialogContentText, IconButton } from '@mui/material';
import { ref, get, update, set, remove, onValue, serverTimestamp } from 'firebase/database';
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import { rdb } from '../../../services/FirebaseConfig';
import './Factures.css'
import { AuthContext } from '../../../contexts/authContext';
import FactureDetails from './FactureDetails';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from "@mui/icons-material";

const Facture = ({ facture,handleOpenModifyFacture,permissions,setOpenDetailsModal,setFactureDetailsEnvolope,index,handleDeleteClick }) =>{
  
  return(
    <TableRow key={facture.uid}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{facture.title}</TableCell>
                <TableCell>{facture.client}</TableCell>
                <TableCell>{new Date(facture?.date).toLocaleString("fr-FR", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })}</TableCell>
                <TableCell>{facture.created_by}</TableCell>
                <TableCell>{facture.updated_by ||  "------------------"}</TableCell>
                <TableCell>{facture.status}</TableCell>
                <TableCell sx={{display:"flex",gap:1}}>
                  {permissions?.canUpdateInvoices && (<IconButton
                    color="primary" 
                    onClick={() => handleOpenModifyFacture(facture)}
                    size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>)}
                  {permissions?.canDeleteInvoices && (<IconButton 
                    color="error" 
                    onClick={() => handleDeleteClick(facture)}
                    size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>)}
                  {permissions?.canUpdateInvoices && (<Button variant="contained" onClick={() => {setOpenDetailsModal(true);setFactureDetailsEnvolope(facture)}}>Details</Button>)}

                </TableCell>
    </TableRow>
  );
}

const Factures = ({permissions}) => {
    const [factures,setFactures] = useState([]);
    const [deleteModal,setDeleteModal] = useState(false);
    const [openFactureModal,setOpenFactureModal] = useState(false);
    const [searchTerm,setSearchTerm] = useState("");
    const [selectedClient,setSelectedClient] = useState("");
    const [loading,setLoading] = useState(false);
    const [updateSign,setUpdateSign] = useState(false);
    const [title,setTitle] = useState("");
    const [client,setClient] = useState("");
    const [status,setStatus] = useState("");
    const [tva,setTva] = useState(0);
    const [payementType,setPayementType] = useState("");
    const [openDetailsModal,setOpenDetailsModal] = useState(false);
    const [selectedFacture,setSelectedFacture] = useState(null);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [isDeleting,setIsDeleting] = useState(false);
    

    const [factureDetailsEnvolope,setFactureDetailsEnvolope] = useState({});

    const { user } = useContext(AuthContext)

    const handleUpdateFacture = async(e) =>{
      e.preventDefault();
      
      const factureData = {
        title:title,
        status:status,
        client:client,
        tva:tva,
        type_virement:payementType,
        validated_by_admin:false,
        updated_by:user.userName,
      }

      await update(ref(rdb, 'factures/' + selectedFacture.id), factureData).then(() => {
            setOpenFactureModal(false);
            setTitle("");
            setStatus("");
            setClient("")
            setPayementType("");
            setTva(0)
            selectedFacture(null);
      }).catch((error) => {
            console.error(error);
      });
    }

    const handleSaveFacture = (e) =>{
      e.preventDefault();

      const id = Date.now();

      const factureData = {
        id:id,
        title:title,
        status:status,
        client:client,
        total_ht:0,
        tva:tva,
        total_ttc:0,
        type_virement:payementType,
        validated_by_admin:false,
        created_by:user.userName,
        date: serverTimestamp()
      }

      try{
            set(ref(rdb, 'factures/' + factureData.id), factureData);
            setOpenFactureModal(false)
        }catch(error){
            console.error("Error saving user data:", error);
        }
    }

    const handleOpenModifyFacture=(facture)=>{
      setSelectedFacture(facture);
      setTitle(facture.title);
      setStatus(facture.status);
      setClient(facture.client);
      setTva(facture.tva)
      setPayementType(facture.type_virement);
      setOpenFactureModal(true);
      setUpdateSign(true);
    }

    const handleCloseForm=()=>{
      setOpenFactureModal(false)
      setTitle("");
      setClient("");
      setStatus("");
      setPayementType("");
      setUpdateSign(false);
    }

    const handleDeleteClick = (facture) => {
    setSelectedFacture(facture);
    setDeleteDialogOpen(true);
  };
    
  const confirmDelete = async() =>{
    if (!selectedFacture) return;
        setIsDeleting(true);
        try {
          const factureRef = ref(rdb, `factures/${selectedFacture.id}`);
          await remove(factureRef);
          setDeleteDialogOpen(false);
          setSelectedFacture(null);
        } catch (err) {
          console.error(err);
          alert("Erreur lors de la suppression");
        } finally {
          setIsDeleting(false);
        }
  }

    useEffect(() => {

    const facturesRef = ref(rdb, "factures");
    const unsubscribe = onValue(facturesRef, (snapshot) => {
        if (snapshot.exists()) {
            const articles = snapshot.val();

            const facturesList = Object.values(articles)
                .filter(facture => facture.title !== '');

            setFactures(facturesList);
        } else {
            setFactures([]);
        }
    });

       return () => unsubscribe();
    }, []);

    const filteredFactures = factures.filter((facture) => {
      const normalizedSearch = searchTerm.trim().toLowerCase();
      if (!normalizedSearch) return true;

      const title = facture.title?.toString().toLowerCase() || '';
      const client = facture.client?.toString().toLowerCase() || '';
      const status = facture.status?.toString().toLowerCase() || '';
      const createdBy = facture.created_by?.toString().toLowerCase() || '';
      const updatedBy = facture.updated_by?.toString().toLowerCase() || '';
      const date = facture.date ? new Date(facture.date).toLocaleDateString('fr-FR') : '';

      return (
        title.includes(normalizedSearch) ||
        client.includes(normalizedSearch) ||
        status.includes(normalizedSearch) ||
        createdBy.includes(normalizedSearch) ||
        updatedBy.includes(normalizedSearch) ||
        date.includes(normalizedSearch)
      );
    });

  return (
    <Container>
      <div className="dasboardAdmin">

        {(permissions?.canDeleteInvoice && deleteModal) && (
        <div className="deleteModalContainer">
          <div className="deleteModal">
            <p>Êtes-vous sûr de vouloir supprimer cette catégorie ?</p>
            <center>
              <button className="cancelButton" onClick={() => setDeleteModal(false)}>Annuler</button>
              <button className="deleteButton" onClick={deleteCategorie}>Supprimer</button>
            </center>
          </div>
        </div>
      )}


        <div className={ openDetailsModal ? "factureDetailContainer" : "factureDetailContainerHidden"}>
          <FactureDetails permissions={permissions} setOpenDetailsModal={setOpenDetailsModal} factureDetailsEnvolope={factureDetailsEnvolope} />
        </div>

      {(openFactureModal) && (
        <div className="categorieModalContainer">
          <div className="addCategorieModal">
          <form className="categorieForm" onSubmit={updateSign ? handleUpdateFacture : handleSaveFacture}>
            <Typography variant="h6" mb={2}>Ajouter une facture</Typography>
            <TextField
              id="filled-helperText"
              label="Title"
              defaultValue={title} 
              variant="filled"
              type='text' 
              required
              size='small'
              className='emailInput'
              fullWidth
              onChange={(e)=> setTitle(e.target.value)}
            />
            <TextField
              id="filled-helperText"
              label="Client"
              defaultValue={client}
              variant="filled"
              type='text'
              required
              size='small'
              className='emailInput'
              fullWidth
              onChange={(e)=> setClient(e.target.value)}
            />
            <TextField
                select
                fullWidth
                required
                size='small'
                label="Status"
                name="Status"
                sx={{marginBottom:"10px"}}
                value={status}
                onChange={(e)=> {setStatus(e.target.value)}}
                disabled={loading}
              >
                  <MenuItem key={0} value={"Payée"}>
                    Payée
                  </MenuItem>
                  <MenuItem key={1} value={"Non payée"}>
                    Non payée
                  </MenuItem>
              </TextField>
              <TextField
                select
                fullWidth
                required
                size='small'
                label="Payement type"
                name="Payement type"
                sx={{marginBottom:"10px"}}
                value={payementType}
                onChange={(e)=> {setPayementType(e.target.value)}}
                disabled={loading}
              >
                  <MenuItem key={0} value={"Non spésifiée"}>
                    Non spésifiée
                  </MenuItem>
                  <MenuItem key={1} value={"Espèce"}>
                    Espèce
                  </MenuItem>
                  <MenuItem key={2} value={"Carte banquaire"}>
                    Carte banquaire
                  </MenuItem>
                  <MenuItem key={3} value={"Chéque"}>
                    Chéque
                  </MenuItem>
              </TextField>
              <TextField
              id="filled-helperText"
              label="Tva"
              defaultValue={tva}
              value={tva}
              variant="filled"
              type='number'
              required
              size='small'
              className='emailInput'
              fullWidth
              onChange={(e)=> setTva(e.target.value)}
            />

            <DialogActions>
                      <Button type='button' onClick={handleCloseForm} color="inherit" disabled={loading}>
                        Annuler
                      </Button>
                      <Button 
                        type="submit" 
                        variant="contained" 
                        color="primary" 
                        disabled={loading}
                        startIcon={loading ? <CircularProgress size={20} /> : null}
                      >
                        {selectedClient ? "Mettre à jour" : "Sauvgarder"}
                      </Button>
            </DialogActions>
          </form>
        </div>
        </div>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, mt: 4,flexWrap:"wrap"}}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Gestion des Factures
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center',justifyContent:"flex-end",width:"100%"}}>
          <TextField
            variant="outlined"
            placeholder="Rechercher une facture..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            size="small"
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: '100%', sm: 300 }, backgroundColor: "white", borderRadius: 1 }}
          />
          {permissions?.canCreateInvoices && (
            <Button
            id="btn-nouveau-article"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenFactureModal(!openFactureModal)}
            sx={{ borderRadius: 2, px: 3, height: 40 }}
          >
            facture
          </Button>
          )}
        </Box>
      </Box>


      <div className="lineSeparator"></div>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Titre</TableCell>
              <TableCell>client</TableCell>
              <TableCell>Date de creation</TableCell>
              <TableCell>Crée par</TableCell>
              <TableCell>Modifié par</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredFactures?.map((facture,index) => (
              <Facture key={facture.id || index} index={index} permissions={permissions} facture={facture} handleDeleteClick={()=> handleDeleteClick(facture)} handleOpenModifyFacture={() => handleOpenModifyFacture(facture)} setOpenDetailsModal={()=> setOpenDetailsModal(true)} setFactureDetailsEnvolope={()=>setFactureDetailsEnvolope(facture)} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
       </div>

       <Dialog open={deleteDialogOpen} onClose={!isDeleting ? () => setDeleteDialogOpen(false) : null}>
          <DialogTitle>Confirmer la suppression</DialogTitle>
          <DialogContent>
            <DialogContentText>
              Voulez-vous vraiment supprimer <strong>{selectedFacture?.title}</strong> ?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)} disabled={isDeleting}>Annuler</Button>
            <Button onClick={confirmDelete} color="error" autoFocus disabled={isDeleting}>
              {isDeleting ? "Suppression..." : "Supprimer"}
            </Button>
          </DialogActions>
        </Dialog>


    </Container>
  )
}

export default Factures