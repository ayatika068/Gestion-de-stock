import React, { useContext, useEffect, useState } from 'react'
import Container from '../../../components/container/Container'
import {
  Alert, Box, Button, CircularProgress, DialogActions,
  IconButton,
  InputAdornment, MenuItem, Paper, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TextField, Typography
} from '@mui/material'
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import { AuthContext } from '../../../contexts/authContext';
import "./Paiements.css";
import { onValue, push, ref, remove, set, update, get } from 'firebase/database';
import { rdb } from '../../../services/FirebaseConfig';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from "@mui/icons-material";


const Paiement = ({ paiement, handleOpenModifyPaiement, handleDeletePaiement, index }) => {
  return (
    <TableRow key={paiement.id}>
      <TableCell>{index + 1}</TableCell>
      <TableCell>{paiement.clientName}</TableCell>
      <TableCell>{paiement.amount} DH</TableCell>
      <TableCell>{paiement.paymentType}</TableCell>
      <TableCell>{paiement.date}</TableCell>
      <TableCell>{paiement.factureTitle || "--"}</TableCell>
      <TableCell>{paiement.created_by}</TableCell>
      <TableCell>{paiement.updated_by || "--"}</TableCell>
      <TableCell sx={{ display: "flex", gap: 1 }}>
        <IconButton
          color="primary" 
          onClick={() => handleOpenModifyPaiement(paiement)}
          size="small">
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton 
          color="error" 
          onClick={() => handleDeletePaiement(paiement)}
          size="small">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </TableCell>
    </TableRow>
  );
}


const PAYMENT_TYPES = ["Carte bancaire", "Chèque", "Espèce"];


const Paiements = () => {
  const [paiements, setPaiements] = useState([]);
  const [factures, setFactures] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [paiementToEdit, setPaiementToEdit] = useState(null);
  const [deleteModal, setDeleteModal] = useState(false);

  const [clientName, setClientName] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentType, setPaymentType] = useState("");
  const [date, setDate] = useState("");
  const [selectedFactureId, setSelectedFactureId] = useState(""); // ✅ facture choisie

  const { user } = useContext(AuthContext);

  useEffect(() => {
    const unsubscribe = getPayementsRealtime((data, err) => {
      if (err) {
        setError("Erreur de chargement des paiements");
      } else {
        setPaiements(data || []);
      }
      setLoading(false);
    });
    return () => unsubscribe && unsubscribe();
  }, []);

  // ✅ Charger les factures
  useEffect(() => {
    const facturesRef = ref(rdb, "factures");
    const unsubscribe = onValue(facturesRef, (snapshot) => {
      if (snapshot.exists()) {
        setFactures(Object.values(snapshot.val()));
      } else {
        setFactures([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const getPayementsRealtime = (callback) => {
    const paiementsRef = ref(rdb, 'paiements');
    return onValue(
      paiementsRef,
      (snapshot) => {
        const data = snapshot.val();
        const payments = data
          ? Object.keys(data).map((key) => ({
              id_payement: key,
              ...data[key],
            }))
          : [];
        callback(payments, null);
      },
      (error) => {
        callback(null, error);
      }
    );
  };

  const handleSavePaiement = async (e) => {
    e.preventDefault();

    const id = Date.now();

    // ✅ Trouver la facture sélectionnée
    const factureChoisie = factures.find(f => f.id == selectedFactureId);

    const paiementData = {
      id: id,
      clientName,
      amount,
      paymentType,
      date,
      factureId: factureChoisie?.id || null,
      factureTitle: factureChoisie?.title || null,
      created_by: user?.userName || "Agent",
      createdAt: new Date().toISOString()
    };

    setLoading(true);
    setError(null);

    try {
      const paiementsRef = ref(rdb, 'paiements');
      const newPaiementRef = push(paiementsRef);
      await set(newPaiementRef, paiementData);
      setFormOpen(false);
      resetForm();
    } catch (err) {
      console.error("Erreur Firebase:", err);
      setError("Erreur lors de l'ajout");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePaiement = async (e) => {
    e.preventDefault();

    if (!paiementToEdit?.id_payement) {
      setError("Erreur : paiement introuvable");
      setLoading(false);
      return;
    }

    const factureChoisie = factures.find(f => f.id == selectedFactureId);

    const paiementData = {
      clientName,
      amount,
      paymentType,
      date,
      factureId: factureChoisie?.id || paiementToEdit.factureId || null,
      factureTitle: factureChoisie?.title || paiementToEdit.factureTitle || null,
      updated_by: user?.userName || "Agent",
      updatedAt: new Date().toISOString(),
    };

    setLoading(true);
    setError(null);

    try {
      const paiementRef = ref(rdb, `paiements/${paiementToEdit.id_payement}`);
      await update(paiementRef, paiementData);
      setFormOpen(false);
      resetForm();
    } catch (err) {
      console.error("Erreur Firebase:", err);
      setError("Erreur lors de la mise à jour");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModifyPaiement = (paiement) => {
    setPaiementToEdit(paiement);
    setClientName(paiement.clientName);
    setAmount(paiement.amount);
    setPaymentType(paiement.paymentType);
    setDate(paiement.date);
    setSelectedFactureId(paiement.factureId || "");
    setFormOpen(true);
  };

  const handleDeletePaiement = (paiement) => {
    setPaiementToEdit(paiement);
    setDeleteModal(true);
  };

  const deletePaiement = async () => {
    if (!paiementToEdit?.id_payement) {
      setError("Erreur : paiement introuvable");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const paiementRef = ref(rdb, `paiements/${paiementToEdit.id_payement}`);
      await remove(paiementRef);
      setDeleteModal(false);
      setPaiementToEdit(null);
    } catch (err) {
      console.error("Erreur Firebase:", err);
      setError("Erreur lors de la suppression");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setClientName("");
    setAmount("");
    setPaymentType("");
    setDate("");
    setSelectedFactureId("");
    setPaiementToEdit(null);
    setError(null);
  };

  const handleClose = () => {
    setFormOpen(false);
    resetForm();
  };

  const filteredPaiements = paiements
    .filter((p) => p.clientName?.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <Container>
      <Box sx={{ p: 4, backgroundColor: "#dbdbdb", minHeight: "100vh" }}>
        {deleteModal && (
          <div className="deleteModalContainer">
            <div className="deleteModal">
              <p>Êtes-vous sûr de vouloir supprimer ce paiement ?</p>
              <center>
                <div style={{display:'flex',alignItems:"center"}}>
                  <button className="cancelButton" onClick={() => { setDeleteModal(false); setPaiementToEdit(null); }}>Annuler</button>
                  <button className="deleteButton" onClick={deletePaiement}>Supprimer</button>
                </div>
              </center>
            </div>
          </div>
        )}

        {formOpen && (
          <div className="articleFormContainer">
            <form onSubmit={paiementToEdit ? handleUpdatePaiement : handleSavePaiement}>
              <Typography variant="h6" mb={2}>
                {paiementToEdit ? "Modifier le paiement" : "Ajouter un paiement"}
              </Typography>

              {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

              <TextField
                fullWidth required size="small"
                label="Nom du client"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                disabled={loading}
              />
              <TextField
                fullWidth required size="small"
                label="Montant (DH)"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
                InputProps={{ inputProps: { min: 0, step: "0.01" } }}
              />
              <TextField
                select fullWidth required size="small"
                label="Type de paiement"
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                disabled={loading}
              >
                {PAYMENT_TYPES.map((type) => (
                  <MenuItem key={type} value={type}>{type}</MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth required size="small"
                label="Date de paiement"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />

              {/* ✅ Dropdown pour choisir la facture */}
              <TextField
                select fullWidth size="small"
                label="Lier à une facture (optionnel)"
                value={selectedFactureId}
                onChange={(e) => setSelectedFactureId(e.target.value)}
                disabled={loading}
                sx={{ mt: 1 }}
              >
                <MenuItem value="">-- Aucune facture --</MenuItem>
                {factures.map((facture) => (
                  <MenuItem key={facture.id} value={facture.id}>
                    {facture.title} — {facture.client}
                  </MenuItem>
                ))}
              </TextField>

              <DialogActions>
                <Button onClick={handleClose} color="inherit" disabled={loading}>
                  Annuler
                </Button>
                <Button
                  type="submit" variant="contained" color="primary"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={20} /> : null}
                >
                  {paiementToEdit ? "Mettre à jour" : "Enregistrer"}
                </Button>
              </DialogActions>
            </form>
          </div>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4,flexWrap:"wrap" }}>
          <Typography variant="h4" component="h1" fontWeight="bold">
            Gestion des Paiements
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center',justifyContent:"flex-end",width:"100%"}}>
            <TextField
              variant="outlined"
              placeholder="Rechercher un client..."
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
            <Button
              variant="contained" color="primary"
              startIcon={<AddIcon />}
              onClick={() => setFormOpen(true)}
              sx={{ borderRadius: 2, px: 3, height: 40 }}
            >
              Paiement
            </Button>
          </Box>
        </Box>

        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>#</TableCell>
                <TableCell>Nom du client</TableCell>
                <TableCell>Montant</TableCell>
                <TableCell>Type de paiement</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Facture liée</TableCell>
                <TableCell>Crée par</TableCell>
                <TableCell>Modifié par</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPaiements?.map((paiement, index) => (
                <Paiement
                  key={paiement.id_payement}
                  index={index}
                  paiement={paiement}
                  handleOpenModifyPaiement={() => handleOpenModifyPaiement(paiement)}
                  handleDeletePaiement={() => handleDeletePaiement(paiement)}
                />
              ))}
            </TableBody>
          </Table>
        </TableContainer>

      </Box>
    </Container>
  );
};

export default Paiements;