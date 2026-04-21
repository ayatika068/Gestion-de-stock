import {Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Switch, Button, Box, Dialog, DialogTitle, DialogContent, DialogActions, FormControlLabel, Grid, TextField, InputAdornment, CircularProgress, IconButton } from '@mui/material';
import React, { useContext, useEffect, useState } from 'react'
import { ref, get, update, set, remove } from 'firebase/database';
import { rdb } from '../../../services/FirebaseConfig';
import Container from '../../../components/container/Container';
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import "./Categories.css";
import { AuthContext } from '../../../contexts/authContext';
import { JsonApiInstance } from '../../../services/JsonApiInstance';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from "@mui/icons-material";


const Categorie = ({ categorie,handleOpenModifyCategorie,handleDeleteCategorie,permissions,index }) =>{

  
  return(
    <TableRow key={categorie.uid}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>{categorie.title}</TableCell>
                <TableCell>{categorie.description}</TableCell>
                <TableCell>{categorie.created_by}</TableCell>
                <TableCell>{categorie.updated_by}</TableCell>
                <TableCell sx={{display:"flex",gap:1}}>
                  {permissions?.canUpdateCategories && (<IconButton
                    color="primary" 
                    onClick={() => handleOpenModifyCategorie(categorie)}
                    size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>)}
                  {permissions?.canDeleteCategories && (<IconButton 
                    color="error" 
                    onClick={() => handleDeleteCategorie(categorie)}
                    size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>)}
                </TableCell>
    </TableRow>
  );
}

const Categories = ({permissions}) => {
    const [categories, setCategories] = useState([]);
    const [openCategorieModal, setOpenCategorieModal] = useState(false);
    const [selectedCategorie, setSelectedCategorie] = useState(null);
    const [updateSign,setUpdateSign] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [deleteModal, setDeleteModal] = useState(false);
    const [loading, setLoading] = useState(false);
    

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const {user} = useContext(AuthContext);


const fetchCategories = async () => {
  /*
      const categoriesRef = ref(rdb, 'categories');
      const snapshot = await get(categoriesRef);
      if (snapshot.exists()) {
        const categories = snapshot.val();
        const categorieList = Object.values(categories).filter(categorie => categorie.title !== '');

        setCategories(categorieList);
      }
        */

      const response = await JsonApiInstance.get("/categories");
        const categorieList = response.data.filter((categorie) => categorie.title !== "");
        setCategories(categorieList);
    };


  const handleOpenModifyCategorie= (categorie) => {
    setSelectedCategorie(categorie);
    setUpdateSign(true);
    setTitle(categorie.title);
    setDescription(categorie.description);
    setOpenCategorieModal(true);
  }

  const handleSaveCategorie = async (e) => {
    e.preventDefault();

    const categorieId = Date.now();

    const categorieData = {
      id: categorieId,
      title: title,
      description: description,
      created_by: user.userName,
      createdAt: new Date().toISOString()
    }

    /*
    set(ref(rdb, 'categories/' + categorieId), categorieData).then(() => {
    setOpenCategorieModal(false);
    fetchCategories(); 
  });
  */

  await JsonApiInstance.post("/categories", categorieData).then(()=>{
    setOpenCategorieModal(false);
    fetchCategories(); 
  }).catch((e)=> console.log(e.message));

}
 
  const handleUpdateCategorie = async (e) => {
    e.preventDefault();

    const categorieData = {
        title: title,
        description: description,
        updated_by: user.userName,
      };
    
      /*
      await update(ref(rdb, 'categories/' + selectedCategorie.id), categorieData).then(() => {
            fetchCategories();
            setOpenCategorieModal(false);
      }).catch((error) => {
            console.error(error);
      });
      */

    await JsonApiInstance.patch("/categories/" + selectedCategorie.id , categorieData).then(()=>{
    fetchCategories(); 
    setOpenCategorieModal(false);
    setUpdateSign(false);
    setSelectedCategorie(null);
    setTitle("");
    setDescription("");
    }).catch((e)=> console.log(e.message));
  }


  const handleDeleteCategorie = (categorie) =>{
    setSelectedCategorie(categorie);
    setDeleteModal(true);
  }

  const handleCloseForm = () => {
    setOpenCategorieModal(false);
    setUpdateSign(false);
    setSelectedCategorie(null);
    setTitle("");
    setDescription("");
  }

  const deleteCategorie = async () =>{
    /*
    await remove(ref(rdb, `categories/${selectedCategorie.id}`));
    setDeleteModal(false);
    setSelectedCategorie(null);
    fetchCategories();
    */

    await JsonApiInstance.delete("/categories/" + selectedCategorie.id).then(()=>{
    setDeleteModal(false);
    setSelectedCategorie(null);
    fetchCategories();
    }).catch((e)=> console.log(e.message));
  }


  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((categorie) => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) return true;

    const title = categorie.title?.toString().toLowerCase() || '';
    const description = categorie.description?.toString().toLowerCase() || '';
    const createdBy = categorie.created_by?.toString().toLowerCase() || '';
    const updatedBy = categorie.updated_by?.toString().toLowerCase() || '';

    return (
      title.includes(normalizedSearch) ||
      description.includes(normalizedSearch) ||
      createdBy.includes(normalizedSearch) ||
      updatedBy.includes(normalizedSearch)
    );
  });

  return (
    <Container>
      <div className="dasboardAdmin">

      {(permissions?.canDeleteCategories && deleteModal) && (
        <div className="deleteModalContainer">
          <div className="deleteModal">
            <p>Êtes-vous sûr de vouloir supprimer cette catégorie ?</p>
            <center>
              <div style={{display:'flex',alignItems:"center"}}>
              <button className="cancelButton" onClick={() => setDeleteModal(false)}>Annuler</button>
              <button className="deleteButton" onClick={deleteCategorie}>Supprimer</button>
              </div>
            </center>
          </div>
        </div>
      )}

      {((permissions?.canCreateCategories || permissions?.canCreateCategories) && openCategorieModal) && (
        <div className="categorieModalContainer">
          <div className="addCategorieModal">
          <form className="categorieForm" onSubmit={updateSign ? handleUpdateCategorie : handleSaveCategorie}>
            <Typography variant="h6" mb={2}>Modifier la categorie</Typography>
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
              label="Description"
              defaultValue={description}
              variant="filled"
              type='text'
              required
              size='small'
              className='emailInput'
              fullWidth
              onChange={(e)=> setDescription(e.target.value)}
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
                        {selectedCategorie ? "Mettre à jour" : "Sauvgarder"}
                      </Button>
            </DialogActions>
          </form>
        </div>
        </div>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, mt: 4,flexWrap:"wrap"}}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Gestion des Categories
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center',justifyContent:"flex-end",width:"100%"}}>
          <TextField
            variant="outlined"
            placeholder="Rechercher une categorie..."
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
          {permissions?.canCreateCategories && (
            <Button
            id="btn-nouveau-article"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setOpenCategorieModal(!openCategorieModal)}
            sx={{ borderRadius: 2, px: 3, height: 40 }}
          >
            categorie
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
              <TableCell>Description</TableCell>
              <TableCell>Crée par</TableCell>
              <TableCell>Modifié par</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCategories?.map((categorie,index) => (
              <Categorie index={index} key={categorie.id || index} permissions={permissions} categorie={categorie} handleOpenModifyCategorie={() => handleOpenModifyCategorie(categorie)} handleDeleteCategorie={() => handleDeleteCategorie(categorie)} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>

       </div>
    </Container>
  )
}

export default Categories