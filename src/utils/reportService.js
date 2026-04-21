import jsPDF from 'jspdf'

// Color scheme
const colors = {
  primary: [41, 98, 255],      // Professional blue
  secondary: [50, 205, 150],   // Teal green
  accent: [255, 152, 0],       // Amber
  dark: [33, 33, 33],          // Dark grey
  lightGrey: [240, 240, 240],  // Light grey
  borderGrey: [200, 200, 200], // Border grey
  white: [255, 255, 255]
}

/**
 * Format date to French locale string
 */
export const formatDateFr = (date) => {
  return new Date(date).toLocaleDateString('fr-FR')
}

/**
 * Filter data by date range
 */
export const filterDataByDateRange = (data, startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  end.setHours(23, 59, 59, 999)

  return data.filter(item => {
    const itemDate = new Date(item.date || item.createdAt)
    return itemDate >= start && itemDate <= end
  })
}

/**
 * Add header with background and decorative elements
 */
const addPdfHeader = (doc, startDate, endDate, userName) => {
  const pageWidth = doc.internal.pageSize.getWidth()
  
  // Header background bar
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2])
  doc.rect(0, 0, pageWidth, 35, 'F')

  // Title
  doc.setTextColor(colors.white[0], colors.white[1], colors.white[2])
  doc.setFontSize(24)
  doc.setFont(undefined, 'bold')
  doc.text('RAPPORT COMPLET', 20, 18)

  // Decorative line
  doc.setDrawColor(colors.secondary[0], colors.secondary[1], colors.secondary[2])
  doc.setLineWidth(0.5)
  doc.line(20, 25, pageWidth - 20, 25)

  // Report metadata
  doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
  doc.setFontSize(10)
  doc.setFont(undefined, 'normal')
  
  const metadataY = 45
  const col1X = 20
  const col2X = 105
  
  doc.text('Période du rapport:', col1X, metadataY)
  doc.setFont(undefined, 'bold')
  doc.text(`${formatDateFr(startDate)} au ${formatDateFr(endDate)}`, col1X, metadataY + 6)
  
  doc.setFont(undefined, 'normal')
  doc.text('Généré par:', col2X, metadataY)
  doc.setFont(undefined, 'bold')
  doc.text(userName || 'Agent', col2X, metadataY + 6)
  
  doc.setFont(undefined, 'normal')
  doc.text('Date de génération:', col1X, metadataY + 15)
  doc.setFont(undefined, 'bold')
  doc.text(formatDateFr(new Date()), col1X, metadataY + 21)

  return metadataY + 30
}

/**
 * Add section title with background
 */
const addSectionTitle = (doc, title, color, yPosition) => {
  const pageWidth = doc.internal.pageSize.getWidth()
  
  // Background rectangle
  doc.setFillColor(color[0], color[1], color[2])
  doc.rect(20, yPosition, pageWidth - 40, 10, 'F')
  
  // Title text
  doc.setTextColor(colors.white[0], colors.white[1], colors.white[2])
  doc.setFontSize(12)
  doc.setFont(undefined, 'bold')
  doc.text(title, 25, yPosition + 7)
  
  return yPosition + 14
}

/**
 * Create a professional table with borders
 */
const createTable = (doc, headers, data, startY, headerColor) => {
  const pageWidth = doc.internal.pageSize.getWidth()
  const margin = 20
  const columnCount = headers.length
  const columnWidth = (pageWidth - margin * 2) / columnCount
  const rowHeight = 7
  const headerRowHeight = 8
  let yPos = startY

  const contentWidth = pageWidth - margin * 2

  // Header row
  doc.setFillColor(headerColor[0], headerColor[1], headerColor[2])
  doc.rect(margin, yPos, contentWidth, headerRowHeight, 'F')
  
  doc.setTextColor(colors.white[0], colors.white[1], colors.white[2])
  doc.setFont(undefined, 'bold')
  doc.setFontSize(9)
  
  // Header borders
  doc.setDrawColor(colors.borderGrey[0], colors.borderGrey[1], colors.borderGrey[2])
  doc.setLineWidth(0.3)
  
  headers.forEach((header, idx) => {
    const xPos = margin + idx * columnWidth
    doc.line(xPos, yPos, xPos, yPos + headerRowHeight)
    doc.text(header, xPos + 2, yPos + 6.5)
  })
  doc.line(margin + contentWidth, yPos, margin + contentWidth, yPos + headerRowHeight)
  doc.line(margin, yPos + headerRowHeight, margin + contentWidth, yPos + headerRowHeight)

  yPos += headerRowHeight

  // Data rows with alternating background
  doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
  doc.setFont(undefined, 'normal')
  doc.setFontSize(8)

  data.forEach((row, rowIdx) => {
    // Alternating row background
    if (rowIdx % 2 === 0) {
      doc.setFillColor(colors.lightGrey[0], colors.lightGrey[1], colors.lightGrey[2])
      doc.rect(margin, yPos, contentWidth, rowHeight, 'F')
    }

    // Row borders
    row.forEach((cell, colIdx) => {
      const xPos = margin + colIdx * columnWidth
      doc.line(xPos, yPos, xPos, yPos + rowHeight)
      doc.text(String(cell || '').substring(0, 25), xPos + 2, yPos + 5.5)
    })
    doc.line(margin + contentWidth, yPos, margin + contentWidth, yPos + rowHeight)
    doc.line(margin, yPos + rowHeight, margin + contentWidth, yPos + rowHeight)

    yPos += rowHeight
  })

  // Right border
  doc.line(margin, startY, margin, yPos)
  doc.line(margin + contentWidth, startY, margin + contentWidth, yPos)

  return yPos
}

/**
 * Generate comprehensive PDF report
 */
export const generateReportPDF = (data, startDate, endDate, userName) => {
  const doc = new jsPDF()
  let yPosition = 0

  // Add professional header
  yPosition = addPdfHeader(doc, startDate, endDate, userName)
  yPosition += 5

  // ==================== FACTURES SECTION ====================
  yPosition = addFacturesSection(doc, data.factures, yPosition)
  yPosition += 8

  // ==================== ARTICLES SECTION ====================
  yPosition = addArticlesSection(doc, data.articles, yPosition)
  yPosition += 8

  // ==================== CATEGORIES SECTION ====================
  yPosition = addCategoriesSection(doc, data.categories, yPosition)

  // Add Summary Page
  addSummaryPage(doc, data)

  // Add professional footer
  addPdfFooter(doc)

  return doc
}

/**
 * Add footer to all pages
 */
const addPdfFooter = (doc) => {
  const pageCount = doc.internal.pages.length - 1
  const pageHeight = doc.internal.pageSize.getHeight()
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    
    // Footer line
    doc.setDrawColor(colors.borderGrey[0], colors.borderGrey[1], colors.borderGrey[2])
    doc.setLineWidth(0.3)
    doc.line(20, pageHeight - 15, doc.internal.pageSize.getWidth() - 20, pageHeight - 15)
    
    // Footer text
    doc.setTextColor(150, 150, 150)
    doc.setFontSize(8)
    doc.setFont(undefined, 'normal')
    doc.text('Rapport généré par Stocky', 20, pageHeight - 10)
    doc.text(`Page ${i} / ${pageCount}`, doc.internal.pageSize.getWidth() - 35, pageHeight - 10)
  }
}

/**
 * Add Factures section to PDF
 */
const addFacturesSection = (doc, factures, startY) => {
  let yPosition = startY

  // Check if we need a new page
  if (yPosition > 220) {
    doc.addPage()
    yPosition = 15
  }

  yPosition = addSectionTitle(doc, 'FACTURES', colors.primary, yPosition)

  if (factures.length > 0) {
    const factureHeaders = ['#', 'Titre', 'Client', 'Date', 'Statut', 'Créé par']
    const factureData = factures.slice(0, 10).map((facture, idx) => [
      idx + 1,
      facture.title?.substring(0, 12) || '',
      facture.client?.substring(0, 10) || '',
      formatDateFr(facture.date),
      facture.status || '',
      facture.created_by?.substring(0, 8) || ''
    ])

    yPosition = createTable(doc, factureHeaders, factureData, yPosition, colors.primary)

    if (factures.length > 10) {
      yPosition += 2
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.setFont(undefined, 'italic')
      doc.text(
        `... et ${factures.length - 10} autres factures`,
        20,
        yPosition
      )
      yPosition += 5
    } else {
      yPosition += 3
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text(`Total: ${factures.length} facture(s)`, 20, yPosition)
      yPosition += 3
    }
  } else {
    doc.setFillColor(255, 245, 230)
    doc.rect(20, yPosition, doc.internal.pageSize.getWidth() - 40, 12, 'F')
    doc.setTextColor(200, 120, 0)
    doc.setFontSize(9)
    doc.text('Aucune facture pour cette période', 25, yPosition + 7)
    yPosition += 15
  }

  return yPosition
}

/**
 * Add Articles section to PDF
 */
const addArticlesSection = (doc, articles, startY) => {
  let yPosition = startY

  // Check if we need a new page
  if (yPosition > 220) {
    doc.addPage()
    yPosition = 15
  }

  yPosition = addSectionTitle(doc, 'ARTICLES', colors.secondary, yPosition)

  if (articles.length > 0) {
    const articleHeaders = ['#', 'Article', 'Catégorie', 'Prix (DH)', 'Stock', 'Créé par']
    const articleData = articles.slice(0, 10).map((article, idx) => [
      idx + 1,
      article.title?.substring(0, 12) || '',
      article.category?.substring(0, 10) || '',
      article.price || '0',
      article.stock || '0',
      article.created_by?.substring(0, 8) || ''
    ])

    yPosition = createTable(doc, articleHeaders, articleData, yPosition, colors.secondary)

    if (articles.length > 10) {
      yPosition += 2
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.setFont(undefined, 'italic')
      doc.text(
        `... et ${articles.length - 10} autres articles`,
        20,
        yPosition
      )
      yPosition += 5
    } else {
      yPosition += 3
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text(`Total: ${articles.length} article(s)`, 20, yPosition)
      yPosition += 3
    }
  } else {
    doc.setFillColor(230, 250, 240)
    doc.rect(20, yPosition, doc.internal.pageSize.getWidth() - 40, 12, 'F')
    doc.setTextColor(0, 150, 100)
    doc.setFontSize(9)
    doc.text('Aucun article pour cette période', 25, yPosition + 7)
    yPosition += 15
  }

  return yPosition
}

/**
 * Add Categories section to PDF
 */
const addCategoriesSection = (doc, categories, startY) => {
  let yPosition = startY

  // Check if we need a new page
  if (yPosition > 220) {
    doc.addPage()
    yPosition = 15
  }

  yPosition = addSectionTitle(doc, 'CATEGORIES', colors.accent, yPosition)

  if (categories.length > 0) {
    const categoryHeaders = ['#', 'Catégorie', 'Description', 'Créé par']
    const categoryData = categories.slice(0, 15).map((category, idx) => [
      idx + 1,
      category.title?.substring(0, 15) || '',
      category.description?.substring(0, 20) || '',
      category.created_by?.substring(0, 8) || ''
    ])

    yPosition = createTable(doc, categoryHeaders, categoryData, yPosition, colors.accent)

    if (categories.length > 15) {
      yPosition += 2
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.setFont(undefined, 'italic')
      doc.text(
        `... et ${categories.length - 15} autres catégories`,
        20,
        yPosition
      )
      yPosition += 5
    } else {
      yPosition += 3
      doc.setFontSize(8)
      doc.setTextColor(100, 100, 100)
      doc.text(`Total: ${categories.length} catégorie(s)`, 20, yPosition)
      yPosition += 3
    }
  } else {
    doc.setFillColor(255, 250, 230)
    doc.rect(20, yPosition, doc.internal.pageSize.getWidth() - 40, 12, 'F')
    doc.setTextColor(200, 150, 0)
    doc.setFontSize(9)
    doc.text('Aucune catégorie pour cette période', 25, yPosition + 7)
    yPosition += 15
  }

  return yPosition
}

/**
 * Add professional Summary page
 */
const addSummaryPage = (doc, data) => {
  doc.addPage()
  const pageWidth = doc.internal.pageSize.getWidth()
  let yPosition = 15

  // Summary header with background
  doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2])
  doc.rect(0, 0, pageWidth, 35, 'F')

  doc.setTextColor(colors.white[0], colors.white[1], colors.white[2])
  doc.setFontSize(22)
  doc.setFont(undefined, 'bold')
  doc.text('RESUME DU RAPPORT', 20, 18)

  doc.setDrawColor(colors.secondary[0], colors.secondary[1], colors.secondary[2])
  doc.setLineWidth(0.5)
  doc.line(20, 25, pageWidth - 20, 25)

  yPosition = 50

  // Stats boxes
  const boxWidth = (pageWidth - 60) / 3
  const boxHeight = 35
  const boxY = yPosition

  // Box 1: Factures
  doc.setFillColor(230, 240, 255)
  doc.rect(20, boxY, boxWidth, boxHeight, 'F')
  doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2])
  doc.setLineWidth(1.5)
  doc.rect(20, boxY, boxWidth, boxHeight)

  doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2])
  doc.setFontSize(28)
  doc.setFont(undefined, 'bold')
  doc.text(String(data.factures.length), 20 + boxWidth / 2 - 5, boxY + 20)

  doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
  doc.setFontSize(9)
  doc.setFont(undefined, 'normal')
  doc.text('FACTURES', 20 + 5, boxY + 30)

  // Box 2: Articles
  doc.setFillColor(230, 250, 240)
  doc.rect(20 + boxWidth + 10, boxY, boxWidth, boxHeight, 'F')
  doc.setDrawColor(colors.secondary[0], colors.secondary[1], colors.secondary[2])
  doc.setLineWidth(1.5)
  doc.rect(20 + boxWidth + 10, boxY, boxWidth, boxHeight)

  doc.setTextColor(colors.secondary[0], colors.secondary[1], colors.secondary[2])
  doc.setFontSize(28)
  doc.setFont(undefined, 'bold')
  doc.text(String(data.articles.length), 20 + boxWidth + 10 + boxWidth / 2 - 5, boxY + 20)

  doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
  doc.setFontSize(9)
  doc.setFont(undefined, 'normal')
  doc.text('ARTICLES', 20 + boxWidth + 10 + 5, boxY + 30)

  // Box 3: Categories
  doc.setFillColor(255, 250, 230)
  doc.rect(20 + (boxWidth + 10) * 2, boxY, boxWidth, boxHeight, 'F')
  doc.setDrawColor(colors.accent[0], colors.accent[1], colors.accent[2])
  doc.setLineWidth(1.5)
  doc.rect(20 + (boxWidth + 10) * 2, boxY, boxWidth, boxHeight)

  doc.setTextColor(colors.accent[0], colors.accent[1], colors.accent[2])
  doc.setFontSize(28)
  doc.setFont(undefined, 'bold')
  doc.text(String(data.categories.length), 20 + (boxWidth + 10) * 2 + boxWidth / 2 - 5, boxY + 20)

  doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
  doc.setFontSize(9)
  doc.setFont(undefined, 'normal')
  doc.text('CATEGORIES', 20 + (boxWidth + 10) * 2 + 5, boxY + 30)

  yPosition = boxY + boxHeight + 25

  // Invoice Status breakdown
  if (data.factures.length > 0) {
    doc.setFontSize(12)
    doc.setFont(undefined, 'bold')
    doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
    doc.text('Statuts des Factures:', 20, yPosition)
    yPosition += 10

    const statusCounts = data.factures.reduce((acc, f) => {
      acc[f.status || 'Non défini'] = (acc[f.status || 'Non défini'] || 0) + 1
      return acc
    }, {})

    doc.setFontSize(10)
    doc.setFont(undefined, 'normal')
    Object.entries(statusCounts).forEach(([status, count], idx) => {
      // Status box
      doc.setFillColor(240, 240, 240)
      doc.rect(20, yPosition - 4, pageWidth - 40, 8, 'F')
      
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2])
      doc.setFont(undefined, 'bold')
      doc.text(status, 25, yPosition + 1)
      
      doc.setTextColor(colors.dark[0], colors.dark[1], colors.dark[2])
      doc.setFont(undefined, 'bold')
      doc.text(String(count), pageWidth - 40, yPosition + 1)
      
      yPosition += 10
    })
  }
}

/**
 * Save PDF with formatted filename
 */
export const savePDFReport = (doc, startDate, endDate) => {
  const fileName = `Rapport_${formatDateFr(startDate).replace(/\//g, '-')}_au_${formatDateFr(endDate).replace(/\//g, '-')}.pdf`
  doc.save(fileName)
  return fileName
}
