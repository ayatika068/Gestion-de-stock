import React, { useState, useContext } from 'react'
import "./Rapport.css"
import Container from '../../../components/container/Container'
import { 
  TextField, 
  Button, 
  Box, 
  Typography, 
  Paper, 
  CircularProgress, 
  Alert,
  Grid,
  Card,
  CardContent
} from '@mui/material'
import { Download as DownloadIcon } from '@mui/icons-material'
import { ref, get } from 'firebase/database'
import { rdb } from '../../../services/FirebaseConfig'
import { JsonApiInstance } from '../../../services/JsonApiInstance'
import { AuthContext } from '../../../contexts/authContext'
import { 
  generateReportPDF, 
  savePDFReport, 
  filterDataByDateRange 
} from '../../../utils/reportService'

const Rapport = () => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useContext(AuthContext)

  // Fetch all data for the report
  const fetchReportData = async () => {
    try {
      const [facturesSnapshot, articlesRes, categoriesRes] = await Promise.all([
        get(ref(rdb, 'factures')),
        JsonApiInstance.get('/articles').catch(() => ({ data: [] })),
        JsonApiInstance.get('/categories').catch(() => ({ data: [] }))
      ])

      // Convert Firebase snapshot to array
      const factures = []
      if (facturesSnapshot.exists()) {
        const facturesData = facturesSnapshot.val()
        Object.entries(facturesData).forEach(([key, value]) => {
          factures.push({
            id: key,
            ...value
          })
        })
      }

      return {
        factures: factures || [],
        articles: articlesRes.data || [],
        categories: categoriesRes.data || []
      }
    } catch (err) {
      console.error('Error fetching report data:', err)
      throw new Error('Erreur lors de la récupération des données')
    }
  }

  // Generate PDF Report
  const generatePDFReport = async () => {
    if (!startDate || !endDate) {
      setError('Veuillez sélectionner une date de début et de fin')
      return
    }

    if (new Date(startDate) > new Date(endDate)) {
      setError('La date de début doit être antérieure à la date de fin')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const data = await fetchReportData()

      // Filter data by date range
      const filteredData = {
        factures: filterDataByDateRange(data.factures, startDate, endDate),
        articles: filterDataByDateRange(data.articles, startDate, endDate),
        categories: filterDataByDateRange(data.categories, startDate, endDate)
      }

      // Generate PDF using utility
      const doc = generateReportPDF(filteredData, startDate, endDate, user?.userName)
      
      // Save PDF
      const fileName = savePDFReport(doc, startDate, endDate)

      setSuccess(`✅ Rapport PDF généré avec succès: ${fileName}`)
      setLoading(false)
    } catch (err) {
      setError(`Erreur: ${err.message}`)
      setLoading(false)
    }
  }

  return (
    <Container>
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
          📊 Générateur de Rapport
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
            Sélectionnez la période du rapport
          </Typography>

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date de début"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date de fin"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                variant="outlined"
              />
            </Grid>
          </Grid>

          <Button
            fullWidth
            variant="contained"
            color="primary"
            size="large"
            startIcon={loading ? <CircularProgress size={20} /> : <DownloadIcon />}
            onClick={generatePDFReport}
            disabled={loading}
            sx={{
              py: 2,
              fontSize: '1rem',
              fontWeight: 'bold',
              background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)'
            }}
          >
            {loading ? 'Génération en cours...' : 'Générer le rapport PDF'}
          </Button>
        </Paper>

        {/* Information Cards */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  📋 Factures
                </Typography>
                <Typography variant="body2">
                  Inclut tous les détails des factures: titre, client, date, statut et créateur
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  📦 Articles
                </Typography>
                <Typography variant="body2">
                  Liste des articles avec prix, stock, catégorie et informations de création
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card>
              <CardContent>
                <Typography color="textSecondary" gutterBottom>
                  🏷️ Catégories
                </Typography>
                <Typography variant="body2">
                  Inclut toutes les catégories avec descriptions et informations de création
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Container>
  )
}

export default Rapport