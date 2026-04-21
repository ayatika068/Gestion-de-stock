import React, { useState, useEffect } from "react";
import { 
  Dialog, DialogTitle, DialogContent, DialogActions, 
  Button, TextField, CircularProgress, 
  Grid, Alert, Stack, Slide
} from "@mui/material";
import { addClient, updateClient } from "../../../services/clientService";


const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const initialFormState = {
  nom: "",
  email: "",
  tel: "",
  adresse: ""
};


const ClientForm = ({ open, handleClose, clientToEdit = null }) => {
  const [formData, setFormData] = useState(initialFormState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (clientToEdit) {
      setFormData({
        ...clientToEdit
      });
    } else {
      setFormData({ ...initialFormState });
    }
    setError(null);
  }, [clientToEdit, open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validations basiques
    if (!formData.nom || !formData.email || !formData.tel || !formData.adresse) {
      setError("Veuillez remplir tous les champs obligatoires (*)");
      return;
    }

    setLoading(true);
    setError(null);

    const dataToSave = {
        nom: formData.nom,
        email: formData.email,
        tel: formData.tel,
        adresse: formData.adresse
    };

    try {
      if (clientToEdit && clientToEdit.id_client) {
        await updateClient(clientToEdit.id_client, dataToSave);
      } else {
        await addClient(dataToSave);
      }
      
      handleClose(); // Ferme si succès
    } catch (err) {
      console.error(err);
      setError("Une erreur s'est produite lors de l'enregistrement du client.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={!loading ? handleClose : null} 
      fullWidth 
      maxWidth="sm"
      TransitionComponent={Transition}
      keepMounted
    >
      <DialogTitle>
        {clientToEdit ? "Modifier le client" : "Nouveau client"}
      </DialogTitle>
      
      <form onSubmit={handleSubmit}>
        <DialogContent dividers>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
          <Stack spacing={2} sx={{ mt: 1 }}>
            {/* Nom */}
            <TextField
              fullWidth
              size="small"
              label="Nom complet *"
              name="nom"
              value={formData.nom}
              onChange={handleChange}
              disabled={loading}
            />
            
            {/* Email */}
            <TextField
              fullWidth
              size="small"
              label="Email *"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />

            {/* Tel */}
            <TextField
              fullWidth
              size="small"
              label="Téléphone *"
              name="tel"
              value={formData.tel}
              onChange={handleChange}
              disabled={loading}
            />

            {/* Adresse */}
            <TextField
              fullWidth
              size="small"
              label="Adresse"
              name="adresse"
              multiline
              rows={2}
              value={formData.adresse}
              onChange={handleChange}
              disabled={loading}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={handleClose} color="inherit" disabled={loading}>
            ANNULER
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {clientToEdit ? "METTRE À JOUR" : "ENREGISTRER"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default ClientForm;
