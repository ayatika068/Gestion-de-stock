import React, { useState, useEffect } from 'react'
import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material'
import { 
  People as PeopleIcon,
  Receipt as ReceiptIcon,
  Inventory2 as InventoryIcon,
  Category as CategoryIcon,
  PersonAdd as PersonAddIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material'
import { ref, get } from 'firebase/database'
import { rdb } from '../../../services/FirebaseConfig'
import { JsonApiInstance } from '../../../services/JsonApiInstance'
import Container from '../../../components/container/Container'
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import './DashboardAdmin.css'

// Color scheme
const COLORS = {
  primary: '#2962FF',
  secondary: '#32CD96',
  accent: '#FF9800',
  warning: '#FFC107',
  danger: '#F44336',
  light: '#F5F5F5',
  border: '#E0E0E0'
}

const StatCard = ({ title, value, icon: Icon, color, bgColor }) => (
  <Card sx={{
    background: bgColor,
    border: `2px solid ${color}`,
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
    '&:hover': {
      boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
      transform: 'translateY(-4px)'
    }
  }}>
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box>
          <Typography color="textSecondary" sx={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase' }}>
            {title}
          </Typography>
          <Typography sx={{ fontSize: '32px', fontWeight: 'bold', color: color, mt: 1 }}>
            {value}
          </Typography>
        </Box>
        <Icon sx={{ fontSize: '48px', color: color, opacity: 0.3 }} />
      </Box>
    </CardContent>
  </Card>
)

const DashboardAdmin = () => {
  const [stats, setStats] = useState({
    clients: 0,
    factures: 0,
    articles: 0,
    categories: 0,
    agents: 0
  })
  const [chartData, setChartData] = useState({
    factures: [],
    articles: [],
    statuses: [],
    articlesByCategory: []
  })
  const [recentFactures, setRecentFactures] = useState([])
  const [recentArticles, setRecentArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')

      // Fetch Factures from Firebase
      const facturesSnapshot = await get(ref(rdb, 'factures'))
      let factures = []
      if (facturesSnapshot.exists()) {
        const facturesData = facturesSnapshot.val()
        factures = Object.entries(facturesData).map(([key, value]) => ({
          id: key,
          ...value
        }))
      }

      // Fetch other data from API
      const [clientsRes, articlesRes, categoriesRes] = await Promise.all([
        JsonApiInstance.get('/clients').catch(() => ({ data: [] })),
        JsonApiInstance.get('/articles').catch(() => ({ data: [] })),
        JsonApiInstance.get('/categories').catch(() => ({ data: [] }))
      ])

      const clients = clientsRes.data || []
      const articles = articlesRes.data || []
      const categories = categoriesRes.data || []

      // Calculate stats
      setStats({
        clients: clients.length,
        factures: factures.length,
        articles: articles.length,
        categories: categories.length,
        agents: clients.length > 0 ? Math.ceil(clients.length / 5) : 0
      })

      // Prepare chart data - All 12 months
      const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
      const facturesByMonth = {}
      
      // Initialize all months with 0
      monthNames.forEach(month => {
        facturesByMonth[month] = 0
      })
      
      // Add counts for months with data
      factures.forEach(f => {
        const date = new Date(f.date)
        const monthIndex = date.getMonth()
        const monthName = monthNames[monthIndex]
        facturesByMonth[monthName] = (facturesByMonth[monthName] || 0) + 1
      })
      
      const facturesChartData = monthNames.map(month => ({
        name: month,
        count: facturesByMonth[month]
      }))

      // Articles by category
      const articlesByCategory = {}
      articles.forEach(a => {
        console.log(a)
        const cat = a.category || 'Sans catégorie'
        articlesByCategory[cat] = (articlesByCategory[cat] || 0) + 1
      })

      console.log(articlesByCategory)
      const articlesChartData = Object.entries(articlesByCategory).map(([name, value]) => ({
        name,
        value
      }))

      console.log(articlesChartData)

      // Invoice statuses
      const statuses = {}
      factures.forEach(f => {
        const status = f.status || 'Nouveau'
        statuses[status] = (statuses[status] || 0) + 1
      })
      const statusesData = Object.entries(statuses).map(([name, value]) => ({
        name,
        value
      }))

      setChartData({
        factures: facturesChartData,
        articles: articlesChartData,
        statuses: statusesData
      })

      // Get recent factures
      setRecentFactures(factures.slice(0, 5).reverse())

      // Get recent articles
      setRecentArticles(articles.slice(0, 5).reverse())

      setLoading(false)
    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Erreur lors du chargement des données')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Container>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px' }}>
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  return (
    <Container>
      <Box sx={{ p: 3 }}>
        {/* Header */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#1a1a1a', mb: 1 }}>
            Tableau de Bord
          </Typography>
          <Typography variant="body2" sx={{ color: '#999' }}>
            Bienvenue! Voici un aperçu de votre système
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Clients"
              value={stats.clients}
              icon={PeopleIcon}
              color={COLORS.primary}
              bgColor="#F0F4FF"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Factures"
              value={stats.factures}
              icon={ReceiptIcon}
              color={COLORS.secondary}
              bgColor="#F0FFF7"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Articles"
              value={stats.articles}
              icon={InventoryIcon}
              color={COLORS.accent}
              bgColor="#FFF8F0"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Catégories"
              value={stats.categories}
              icon={CategoryIcon}
              color={COLORS.warning}
              bgColor="#FFFBF0"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={2.4}>
            <StatCard
              title="Agents"
              value={stats.agents}
              icon={PersonAddIcon}
              color={COLORS.danger}
              bgColor="#FFF0F0"
            />
          </Grid>
        </Grid>

        {/* Charts Section */}
        <Grid container spacing={3}>
          {/* Factures by Month */}
          <Grid item sx={{width:"100%"}} xs={12} md={6}>
            <Paper sx={{
              p: 3,
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
              border: `1px solid ${COLORS.border}`
            }}>
              <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 2, color: '#1a1a1a' }}>
                Factures par Mois
              </Typography>
              {chartData.factures.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData.factures}>
                    <CartesianGrid strokeDasharray="3 3" stroke={COLORS.border} />
                    <XAxis dataKey="name" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#fff',
                        border: `1px solid ${COLORS.border}`,
                        borderRadius: '8px'
                      }}
                    />
                    <Bar dataKey="count" fill={COLORS.secondary} radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="textSecondary">Aucune données</Typography>
                </Box>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Recent Factures Table */}
        <Paper sx={{
          marginTop:"30px",
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden'
        }}>
          <Box sx={{ p: 3, borderBottom: `1px solid ${COLORS.border}` }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>
              Factures Récentes
            </Typography>
          </Box>

          <TableContainer sx={{ maxHeight: 400 }}>
            <Table>
              <TableHead sx={{ backgroundColor: COLORS.light }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Titre</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Client</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Date</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Statut</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentFactures.length > 0 ? (
                  recentFactures.map((facture, idx) => (
                    <TableRow
                      key={facture.id}
                      sx={{
                        '&:hover': { backgroundColor: COLORS.light },
                        borderBottom: `1px solid ${COLORS.border}`
                      }}
                    >
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: '500' }}>{facture.title}</TableCell>
                      <TableCell>{facture.client}</TableCell>
                      <TableCell>
                        {new Date(facture.date).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'inline-block',
                            px: 2,
                            py: 0.5,
                            backgroundColor:
                              facture.status === 'Payée' ? '#E8F5E9' :
                              facture.status === 'En attente' ? '#FFF3E0' :
                              'transparent',
                            color:
                              facture.status === 'Payée' ? COLORS.secondary :
                              facture.status === 'En attente' ? COLORS.accent :
                              '#666',
                            borderRadius: '6px',
                            fontWeight: '500',
                            fontSize: '12px'
                          }}
                        >
                          {facture.status || 'Nouveau'}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3 }}>
                      <Typography color="textSecondary">Aucune facture</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Recent Articles Table */}
        <Paper sx={{
          marginTop: '30px',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden'
        }}>
          <Box sx={{ p: 3, borderBottom: `1px solid ${COLORS.border}` }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>
              Articles Récents
            </Typography>
          </Box>

          <TableContainer sx={{ maxHeight: 400 }}>
            <Table>
              <TableHead sx={{ backgroundColor: COLORS.light }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>#</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Nom</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Catégorie</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Prix</TableCell>
                  <TableCell sx={{ fontWeight: 'bold', color: '#1a1a1a' }}>Stock</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentArticles.length > 0 ? (
                  recentArticles.map((article, idx) => (
                    <TableRow
                      key={article.id}
                      sx={{
                        '&:hover': { backgroundColor: COLORS.light },
                        borderBottom: `1px solid ${COLORS.border}`
                      }}
                    >
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell sx={{ fontWeight: '500' }}>{article.name || article.title}</TableCell>
                      <TableCell>{article.category || 'N/A'}</TableCell>
                      <TableCell>{article.price ? `${article.price} DH` : 'N/A'}</TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            display: 'inline-block',
                            px: 2,
                            py: 0.5,
                            backgroundColor: article.stock > 0 ? '#E8F5E9' : '#FFEBEE',
                            color: article.stock > 0 ? '#32CD96' : '#F44336',
                            borderRadius: '6px',
                            fontWeight: '500',
                            fontSize: '12px'
                          }}
                        >
                          {article.stock || 0}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} sx={{ textAlign: 'center', py: 3 }}>
                      <Typography color="textSecondary">Aucun article</Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      </Box>
    </Container>
  )
}

export default DashboardAdmin