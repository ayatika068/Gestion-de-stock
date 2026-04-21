import React, { useState, useEffect, useContext } from 'react'
import {
  Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Box, Grid, Card, CardContent,
  CircularProgress, Alert, Chip
} from '@mui/material'
import {
  Receipt as ReceiptIcon,
  Paid as PaidIcon,
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  ArrowUpward as ArrowUpIcon,
} from '@mui/icons-material'
import { ref, onValue } from 'firebase/database'
import { rdb } from '../../../services/FirebaseConfig'
import Container from '../../../components/container/Container'
import { AuthContext } from '../../../contexts/authContext'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
  AreaChart, Area
} from 'recharts'
import './DashboardAgent.css'

const COLORS = {
  primary: '#4F46E5',
  secondary: '#10B981',
  accent: '#F59E0B',
  danger: '#EF4444',
  light: '#F8FAFC',
  border: '#E2E8F0',
  dark: '#1E293B',
  muted: '#94A3B8'
}

const PIE_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444']

const StatCard = ({ title, value, icon: Icon, gradient, subtitle, trend }) => (
  <Card sx={{
    background: gradient,
    borderRadius: '16px',
    boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
    border: 'none',
    overflow: 'hidden',
    position: 'relative',
    transition: 'all 0.3s ease',
    '&:hover': {
      transform: 'translateY(-6px)',
      boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
    }
  }}>
    <Box sx={{
      position: 'absolute', top: -20, right: -20,
      width: 120, height: 120, borderRadius: '50%',
      background: 'rgba(255,255,255,0.1)'
    }} />
    <Box sx={{
      position: 'absolute', bottom: -30, right: 30,
      width: 80, height: 80, borderRadius: '50%',
      background: 'rgba(255,255,255,0.08)'
    }} />
    <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{
          width: 48, height: 48, borderRadius: '12px',
          background: 'rgba(255,255,255,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <Icon sx={{ fontSize: '24px', color: 'white' }} />
        </Box>
        {trend && (
          <Chip
            icon={<ArrowUpIcon sx={{ fontSize: '12px !important', color: 'white !important' }} />}
            label={trend}
            size="small"
            sx={{ background: 'rgba(255,255,255,0.2)', color: 'white', fontSize: '11px', height: '24px' }}
          />
        )}
      </Box>
      <Typography sx={{ fontSize: '13px', fontWeight: '600', color: 'rgba(255,255,255,0.8)', textTransform: 'uppercase', letterSpacing: '0.5px', mb: 0.5 }}>
        {title}
      </Typography>
      <Typography sx={{ fontSize: '28px', fontWeight: '800', color: 'white', lineHeight: 1.2, mb: 0.5 }}>
        {value}
      </Typography>
      {subtitle && (
        <Typography sx={{ fontSize: '12px', color: 'rgba(255,255,255,0.7)' }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
)

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <Box sx={{
        background: 'white', border: '1px solid #E2E8F0',
        borderRadius: '10px', p: 2,
        boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
      }}>
        <Typography sx={{ fontSize: '12px', color: '#94A3B8', mb: 0.5 }}>{label}</Typography>
        <Typography sx={{ fontSize: '16px', fontWeight: 'bold', color: '#4F46E5' }}>
          {payload[0].value.toLocaleString()} DH
        </Typography>
      </Box>
    )
  }
  return null
}

const DashboardAgent = () => {
  const [paiements, setPaiements] = useState([])
  const [factures, setFactures] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, permissions } = useContext(AuthContext)

  useEffect(() => {
    if (!user?.userName) return

    const paiementsRef = ref(rdb, 'paiements')
    const unsubPaiements = onValue(paiementsRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val()
        const list = Object.keys(data).map(key => ({ id_payement: key, ...data[key] }))
        // ✅ Filtrer par agent connecté
        const myPaiements = list.filter(p => p.created_by === user?.userName)
        setPaiements(myPaiements)
      } else {
        setPaiements([])
      }
      setLoading(false)
    })

    let unsubFactures = null
    if (permissions?.canReadInvoices) {
      const facturesRef = ref(rdb, 'factures/')
      unsubFactures = onValue(facturesRef, (snapshot) => {
        if (snapshot.exists()) {
          const data = Object.values(snapshot.val())
          // ✅ Filtrer par agent connecté
          const myFactures = data.filter(f => f.created_by === user?.userName)

          console.log(myFactures)
          setFactures(myFactures)
        } else {
          setFactures([])
        }
      })
    }

    return () => {
      unsubPaiements()
      if (unsubFactures) unsubFactures()
    }
  }, [permissions, user])

  const totalPaiements = paiements.length;
  const totalFactures = factures.length;
  const totalMontant = paiements.reduce((sum, p) => sum + Number(p.amount || 0), 0)
  const facturesPayees = factures.filter(f => f.status === "Payée").length

  const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']
  const paiementsByMonth = {}
  monthNames.forEach(m => paiementsByMonth[m] = 0)
  paiements.forEach(p => {
    const date = new Date(p.date)
    if (!isNaN(date)) {
      paiementsByMonth[monthNames[date.getMonth()]] += Number(p.amount || 0)
    }
  })
  const paiementsChartData = monthNames.map(month => ({
    name: month,
    montant: paiementsByMonth[month]
  }))

  const statusData = {}
  factures.forEach(f => {
    const s = f.status || 'Nouveau'
    statusData[s] = (statusData[s] || 0) + 1
  })
  const statusChartData = Object.entries(statusData).map(([name, value]) => ({ name, value }))

  const recentPaiements = [...paiements]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)

  if (loading) {
    return (
      <Container>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px', flexDirection: 'column', gap: 2 }}>
          <CircularProgress sx={{ color: '#4F46E5' }} size={48} />
          <Typography sx={{ color: '#94A3B8' }}>Chargement...</Typography>
        </Box>
      </Container>
    )
  }

  return (
    <Container>
      <Box sx={{ p: 3, background: '#F8FAFC', minHeight: '100vh' }}>

        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: '800', color: COLORS.dark, mb: 0.5 }}>
              Tableau de Bord
            </Typography>
            <Typography variant="body2" sx={{ color: COLORS.muted, fontSize: '14px' }}>
              👋 Bienvenue <strong>{user?.userName}</strong> — Voici un aperçu de votre activité
            </Typography>
          </Box>
          <Box sx={{
            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
            borderRadius: '12px', px: 2, py: 1
          }}>
            <Typography sx={{ color: 'white', fontSize: '13px', fontWeight: '600' }}>
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </Typography>
          </Box>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '12px' }}>{error}</Alert>}

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={permissions?.canReadInvoices ? 3 : 6}>
            <StatCard
              title="Total Paiements"
              value={totalPaiements}
              icon={PaidIcon}
              gradient="linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)"
              subtitle="paiements enregistrés"
            />
          </Grid>
          <Grid item xs={12} sm={6} md={permissions?.canReadInvoices ? 3 : 6}>
            <StatCard
              title="Montant Total"
              value={`${totalMontant.toLocaleString()} DH`}
              icon={TrendingUpIcon}
              gradient="linear-gradient(135deg, #10B981 0%, #059669 100%)"
              subtitle="tous paiements confondus"
            />
          </Grid>
          {permissions?.canReadInvoices && (
            <>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Total Factures"
                  value={totalFactures}
                  icon={ReceiptIcon}
                  gradient="linear-gradient(135deg, #F59E0B 0%, #D97706 100%)"
                  subtitle="factures créées"
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <StatCard
                  title="Factures Payées"
                  value={facturesPayees}
                  icon={CheckCircleIcon}
                  gradient="linear-gradient(135deg, #EF4444 0%, #DC2626 100%)"
                  subtitle={`sur ${totalFactures} factures`}
                />
              </Grid>
            </>
          )}
        </Grid>

        {/* Charts */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={permissions?.canReadInvoices ? 8 : 12}>
            <Paper sx={{
              p: 3, borderRadius: '16px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
              border: `1px solid ${COLORS.border}`
            }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: '700', color: COLORS.dark }}>
                    Montant des Paiements
                  </Typography>
                  <Typography variant="body2" sx={{ color: COLORS.muted, fontSize: '12px' }}>
                    Évolution mensuelle
                  </Typography>
                </Box>
                <Box sx={{ background: '#EEF2FF', borderRadius: '8px', px: 1.5, py: 0.5 }}>
                  <Typography sx={{ color: '#4F46E5', fontSize: '12px', fontWeight: '600' }}>2026</Typography>
                </Box>
              </Box>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={paiementsChartData}>
                  <defs>
                    <linearGradient id="colorMontant" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="name" stroke={COLORS.muted} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis stroke={COLORS.muted} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="montant"
                    stroke="#4F46E5"
                    strokeWidth={3}
                    fill="url(#colorMontant)"
                    dot={{ fill: '#4F46E5', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: '#4F46E5', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {permissions?.canReadInvoices && (
            <Grid item xs={12} md={4}>
              <Paper sx={{
                p: 3, borderRadius: '16px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
                border: `1px solid ${COLORS.border}`, height: '100%'
              }}>
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ fontWeight: '700', color: COLORS.dark }}>
                    Factures par Statut
                  </Typography>
                  <Typography variant="body2" sx={{ color: COLORS.muted, fontSize: '12px' }}>
                    Répartition globale
                  </Typography>
                </Box>
                {statusChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%" cy="45%"
                        outerRadius={90} innerRadius={50}
                        dataKey="value" paddingAngle={3}
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={index} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Legend
                        iconType="circle" iconSize={8}
                        formatter={(value) => <span style={{ fontSize: '12px', color: COLORS.dark }}>{value}</span>}
                      />
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 6 }}>
                    <Typography sx={{ color: COLORS.muted, fontSize: '14px' }}>Aucune donnée</Typography>
                  </Box>
                )}
              </Paper>
            </Grid>
          )}
        </Grid>

        {/* Paiements récents */}
        <Paper sx={{
          borderRadius: '16px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
          border: `1px solid ${COLORS.border}`,
          overflow: 'hidden'
        }}>
          <Box sx={{
            p: 3, borderBottom: `1px solid ${COLORS.border}`,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: '700', color: COLORS.dark }}>
                Paiements Récents
              </Typography>
              <Typography variant="body2" sx={{ color: COLORS.muted, fontSize: '12px' }}>
                Les 5 derniers paiements
              </Typography>
            </Box>
            <Chip
              label={`${totalPaiements} total`}
              size="small"
              sx={{ background: '#EEF2FF', color: '#4F46E5', fontWeight: '600', fontSize: '12px' }}
            />
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ background: '#F8FAFC' }}>
                  <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>#</TableCell>
                  <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>Client</TableCell>
                  <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>Montant</TableCell>
                  <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>Type</TableCell>
                  <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>Date</TableCell>
                  {permissions?.canReadInvoices && (
                    <TableCell sx={{ fontWeight: '700', color: COLORS.muted, fontSize: '12px', textTransform: 'uppercase' }}>Facture</TableCell>
                  )}
                </TableRow>
              </TableHead>
              <TableBody>
                {recentPaiements.length > 0 ? (
                  recentPaiements.map((paiement, idx) => (
                    <TableRow key={paiement.id_payement} sx={{
                      '&:hover': { background: '#F8FAFC' },
                      borderBottom: `1px solid ${COLORS.border}`
                    }}>
                      <TableCell>
                        <Box sx={{
                          width: 28, height: 28, borderRadius: '8px',
                          background: '#EEF2FF', display: 'flex',
                          alignItems: 'center', justifyContent: 'center'
                        }}>
                          <Typography sx={{ fontSize: '12px', fontWeight: '700', color: '#4F46E5' }}>{idx + 1}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <Box sx={{
                            width: 36, height: 36, borderRadius: '50%',
                            background: 'linear-gradient(135deg, #4F46E5, #7C3AED)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <Typography sx={{ color: 'white', fontSize: '13px', fontWeight: '700' }}>
                              {paiement.clientName?.charAt(0).toUpperCase()}
                            </Typography>
                          </Box>
                          <Typography sx={{ fontWeight: '600', color: COLORS.dark, fontSize: '14px' }}>
                            {paiement.clientName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ fontWeight: '700', color: '#10B981', fontSize: '14px' }}>
                          {Number(paiement.amount).toLocaleString()} DH
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={paiement.paymentType}
                          size="small"
                          sx={{
                            background: paiement.paymentType === 'Espèce' ? '#F0FDF4' :
                              paiement.paymentType === 'Chèque' ? '#EEF2FF' : '#FFF7ED',
                            color: paiement.paymentType === 'Espèce' ? '#10B981' :
                              paiement.paymentType === 'Chèque' ? '#4F46E5' : '#F59E0B',
                            fontWeight: '600', fontSize: '11px'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography sx={{ color: COLORS.muted, fontSize: '13px' }}>
                          {new Date(paiement.date).toLocaleDateString('fr-FR')}
                        </Typography>
                      </TableCell>
                      {permissions?.canReadInvoices && (
                        <TableCell>
                          {paiement.factureTitle ? (
                            <Chip
                              label={`📄 ${paiement.factureTitle}`}
                              size="small"
                              sx={{ background: '#F0FDF4', color: '#10B981', fontWeight: '600', fontSize: '11px' }}
                            />
                          ) : (
                            <Typography sx={{ color: COLORS.muted, fontSize: '13px' }}>--</Typography>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={permissions?.canReadInvoices ? 6 : 5} sx={{ textAlign: 'center', py: 6 }}>
                      <Typography sx={{ color: COLORS.muted }}>Aucun paiement trouvé</Typography>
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

export default DashboardAgent