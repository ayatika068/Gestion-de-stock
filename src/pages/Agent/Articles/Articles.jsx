import React, { useContext, useEffect, useState } from 'react'
import Container from '../../../components/container/Container'
import { Alert, Box, Button, CircularProgress, DialogActions, DialogContent, Grid, IconButton, InputAdornment, MenuItem, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Typography } from '@mui/material'
import { Add as AddIcon, Search as SearchIcon } from "@mui/icons-material";
import { rdb } from '../../../services/FirebaseConfig';
import { get, onValue, ref, remove, set, update } from 'firebase/database';
import { AuthContext } from '../../../contexts/authContext';
import "./Articles.css";
import { JsonApiInstance } from '../../../services/JsonApiInstance';
import { 
  Edit as EditIcon, 
  Delete as DeleteIcon
} from "@mui/icons-material";

const Article = ({ article, handleOpenModifyArticle, handleDeleteArticle,index ,permissions}) => {
    return(
        <TableRow key={article.id}>
            <TableCell>{index + 1}</TableCell>
            <TableCell>{article.title}</TableCell>
            <TableCell>{article.category}</TableCell>
            <TableCell>{article.price} DH</TableCell>
            <TableCell>{article.stock}</TableCell>
            <TableCell>{article.description}</TableCell>
            <TableCell>{article.created_by}</TableCell> 
            <TableCell>{article.updated_by}</TableCell>
            <TableCell sx={{display:"flex",gap:1}}>
                  {permissions?.canUpdateProducts && (<IconButton
                    color="primary" 
                    onClick={() => handleOpenModifyArticle(article)}
                    size="small">
                    <EditIcon fontSize="small" />
                  </IconButton>)}
                  {permissions?.canDeleteProducts && (<IconButton 
                    color="error" 
                    onClick={() => handleDeleteArticle(article)}
                    size="small">
                    <DeleteIcon fontSize="small" />
                  </IconButton>)}

                        </TableCell>
        </TableRow>
    );
}

const Articles = ({permissions}) => {
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [articleToEdit, setArticleToEdit] = useState(null);
    const [title, setTitle] = useState("");
    const [categoryTitle, setCategoryTitle] = useState("");
    const [price, setPrice] = useState("");
    const [stock, setStock] = useState("");
    const [description, setDescription] = useState("");
    const [categories, setCategories] = useState([]);
    const [deleteModal, setDeleteModal] = useState(false);
    

    const {user} = useContext(AuthContext);

    const fetchCategories = async () => {
          const response = await JsonApiInstance.get("/categories");
            const categorieList = response.data.filter((categorie) => categorie.title !== "").map(categorie => categorie.title );
            setCategories(categorieList);
        };

        const fetchArticles = async () => {
          const response = await JsonApiInstance.get("/articles");
            const articleList = response.data.filter((article) => article.title !== "");
            setArticles(articleList);
        };

     const handleSaveArticle = async (e) => {
         e.preventDefault();
     
         const articleId = Date.now();

         const articleData = {
           id: articleId,
           title: title,
           description: description,
           category: categoryTitle,
           price:price,
           stock:stock,
           created_by: user.userName,
           createdAt: new Date().toISOString()
         }
     

       await JsonApiInstance.post("/articles", articleData).then(()=>{
           setFormOpen(false);
           fetchArticles(); 
           setTitle("");
           setDescription("");
           setStock("");
           setPrice("");
         }).catch((e)=> console.log(e.message));
     
     }

     const handleUpdateAticle = async(e)=>{
        e.preventDefault();

        const articleData = {
           title: title,
           description: description,
           category: categoryTitle,
           price:price,
           stock:stock,
           updated_by: user.userName,
        };
        setLoading(true);
              await JsonApiInstance.patch("/articles/" + articleToEdit.id , articleData).then(()=>{
                fetchArticles()
                    setFormOpen(false);
                    setLoading(false)
                    setTitle("");
                    setDescription("");
                    setStock("");
                    setPrice("");
                    setCategoryTitle("");
                    setArticleToEdit(null);
                  }).catch((e)=> console.log(e.message));
     }

     const handleOpenModifyArticle = (article) => {
        setArticleToEdit(article);
        setTitle(article.title);
        setCategoryTitle(article.category);
        setPrice(article.price);
        setStock(article.stock);
        setDescription(article.description);
        setFormOpen(true);
     }

     const handleDeleteArticle = (article)=>{
        setArticleToEdit(article);
        setDeleteModal(true);
     }

     const deleteArticle=async()=>{
          await JsonApiInstance.delete("/articles/" + articleToEdit.id).then(()=>{
            fetchArticles();
            setDeleteModal(false);
            articleToEdit(null);
              }).catch((e)=> console.log(e.message));
     }

     const handleClose = () => {
        setFormOpen(false);
        setArticleToEdit(null);
        setTitle("");
        setCategoryTitle("");
        setPrice("");
        setStock("");
        setDescription("");
     }


     /*
     useEffect(() => {

    const articlesRef = ref(rdb, "articles");
    fetchCategories();
    const unsubscribe = onValue(articlesRef, (snapshot) => {
        if (snapshot.exists()) {
            const articles = snapshot.val();

            const articlesList = Object.values(articles)
                .filter(article => article.title !== '');

            setArticles(articlesList);
        } else {
            setArticles([]);
        }
    });

       return () => unsubscribe();
    }, []);
    */

    useEffect(()=>{
      fetchArticles();
      fetchCategories();
    },[])

    const filteredArticles = articles.filter((article) => {
      const normalizedSearch = searchTerm.trim().toLowerCase();
      if (!normalizedSearch) return true;

      const title = article.title?.toString().toLowerCase() || '';
      const category = article.category?.toString().toLowerCase() || '';
      const description = article.description?.toString().toLowerCase() || '';
      const createdBy = article.created_by?.toString().toLowerCase() || '';
      const updatedBy = article.updated_by?.toString().toLowerCase() || '';

      return (
        title.includes(normalizedSearch) ||
        category.includes(normalizedSearch) ||
        description.includes(normalizedSearch) ||
        createdBy.includes(normalizedSearch) ||
        updatedBy.includes(normalizedSearch)
      );
    });

  return (
    <Container>
        <Box sx={{ p: 4, backgroundColor: "#dbdbdb", minHeight: "100vh" }}>
        {deleteModal && (
        <div className="deleteModalContainer">
          <div className="deleteModal">
            <p>Êtes-vous sûr de vouloir supprimer ce article ?</p>
            <center>
              <div style={{display:'flex',alignItems:"center"}}>
              <button className="cancelButton" onClick={() => {setDeleteModal(false); setArticleToEdit(null);}}>Annuler</button>
              <button className="deleteButton" onClick={deleteArticle}>Supprimer</button>
              </div>
            </center>
          </div>
        </div>
      )}

            {formOpen && (
            <div className="articleFormContainer">
            <form onSubmit={articleToEdit ? handleUpdateAticle : handleSaveArticle}>
                <Typography variant="h6" mb={2}>Ajouter un article</Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          
            {/* Nom */}
              <TextField
                fullWidth
                required
                size='small'
                label="Nom de l'article *"
                name="nom"
                type='text'
                value={title}
                onChange={(e)=> setTitle(e.target.value)}
                disabled={loading}
              />
            
              <TextField
                select
                fullWidth
                required
                size='small'
                label="Catégorie *"
                name="categorie"
                value={categoryTitle}
                onChange={(e)=> {setCategoryTitle(e.target.value)}}
                disabled={loading}
              >
                {categories?.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </TextField>

            {/* Prix */}
              <TextField
                fullWidth
                label="Prix (MAD) *"
                name="prix"
                required
                type="number"
                value={price}
                onChange={(e)=> setPrice(e.target.value)}
                disabled={loading}
                InputProps={{ inputProps: { min: 0, step: "0.01" } }}
              />

            {/* Quantité */}
              <TextField
                fullWidth
                label="Quantité en stock *"
                name="quantite"
                type="number"
                required
                value={stock}
                onChange={(e)=> setStock(e.target.value)}
                disabled={loading}
                InputProps={{ inputProps: { min: 0 } }}
              />

            {/* Description */}
              <TextField
                fullWidth
                label="Description"
                name="description"
                multiline
                rows={3}
                value={description}
                onChange={(e)=> setDescription(e.target.value)}
                disabled={loading}
              />

        <DialogActions>
          <Button onClick={handleClose} color="inherit" disabled={loading}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            color="primary" 
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} /> : null}
          >
            {articleToEdit ? "Mettre à jour" : "Enregistrer"}
          </Button>
        </DialogActions>
      </form>
                </div>
            )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4,flexWrap:"wrap" }}>
        <Typography variant="h4" component="h1" fontWeight="bold">
          Gestion des Articles
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center',justifyContent:"flex-end",width:"100%" }}>
          <TextField
            variant="outlined"
            placeholder="Rechercher un article..."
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
          {permissions.canCreateProducts && (
            <Button
            id="btn-nouveau-article"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => setFormOpen(true)}
            sx={{ borderRadius: 2, px: 3, height: 40}}>
            Article
          </Button>
          )}
        </Box>
      </Box>


      <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>#</TableCell>
                    <TableCell>Titre</TableCell>
                    <TableCell>Categorie</TableCell>
                    <TableCell>Prix</TableCell>
                    <TableCell>Quantité</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Crée par</TableCell>
                    <TableCell>Modifié par</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredArticles?.map((article,index) => (
                    <Article key={article.id} index={index} article={article} permissions={permissions} handleOpenModifyArticle={() => handleOpenModifyArticle(article)} handleDeleteArticle={() => handleDeleteArticle(article)} />
                  ))}
                </TableBody>
              </Table>
            </TableContainer>


     
    </Box>
    </Container>
  )
}

export default Articles