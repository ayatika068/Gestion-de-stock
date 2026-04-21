# 📊 Rapport Feature Documentation

## Overview
The Report (Rapport) page allows users to generate comprehensive PDF reports containing data about factures (invoices), articles, and categories within a specified date range.

## Features

### 1. **Date Range Selection**
   - Select start date and end date for the report
   - Dates are validated to ensure start date is before end date
   - User-friendly Material-UI date pickers

### 2. **PDF Generation**
   - One-click PDF download
   - Professional formatting with multiple sections
   - Automatic page breaks for long reports
   - Custom headers, tables, and summary sections

### 3. **Report Sections**

#### Factures (Invoices)
- Title of the invoice
- Client name
- Invoice date
- Status
- Created by (user)
- Shows first 10 entries, with count of additional items

#### Articles
- Article title
- Category
- Price (in DH)
- Stock quantity
- Created by (user)
- Shows first 10 entries, with count of additional items

#### Categories
- Category title
- Description
- Created by (user)
- Shows first 15 entries, with count of additional items

#### Summary
- Total count of factures
- Total count of articles
- Total count of categories
- Status breakdown for invoices

## How to Use

### For Users

1. **Navigate to Reports**
   - Go to Agent Dashboard → Rapports (Reports)

2. **Select Date Range**
   - Click on "Date de début" (Start Date) field
   - Select your desired start date
   - Click on "Date de fin" (End Date) field
   - Select your desired end date

3. **Generate Report**
   - Click the blue "Générer le rapport PDF" button
   - Wait for PDF to be generated (shows loading spinner)
   - PDF will automatically download with filename: `Rapport_[startDate]_au_[endDate].pdf`

4. **Error Handling**
   - If dates are missing: "Veuillez sélectionner une date de début et de fin"
   - If start date > end date: "La date de début doit être antérieure à la date de fin"
   - API errors: Will display error message with details

## Technical Details

### Files Modified/Created

1. **[Rapport.jsx](./frontend/src/pages/Agent/Rapports/Rapport.jsx)** (Updated)
   - Main React component for the report page
   - Handles state management (dates, loading, errors)
   - Integrates with API to fetch data

2. **[reportService.js](./frontend/src/utils/reportService.js)** (New)
   - Utility functions for PDF generation
   - Date filtering logic
   - PDF formatting and styling
   - Exported functions:
     - `formatDateFr(date)` - Format dates to French locale
     - `filterDataByDateRange(data, startDate, endDate)` - Filter data by date
     - `generateReportPDF(data, startDate, endDate, userName)` - Generate PDF
     - `savePDFReport(doc, startDate, endDate)` - Save and download PDF

3. **[Rapport.css](./frontend/src/pages/Agent/Rapports/Rapport.css)** (Updated)
   - Styling for the report page
   - Responsive design for mobile and desktop
   - Loading animations

### Dependencies

- **jsPDF**: PDF generation library
- **axios**: HTTP client (via JsonApiInstance) for API calls
- **Material-UI**: UI components (TextField, Button, Card, etc.)
- **React**: Frontend framework

### API Endpoints Used

```
GET /factures      - Fetch all invoices
GET /articles      - Fetch all articles
GET /categories    - Fetch all categories
```

## Customization Options

### Modify Report Sections
Edit `reportService.js` functions:
- `addFacturesSection()` - Customize invoice section
- `addArticlesSection()` - Customize articles section
- `addCategoriesSection()` - Customize categories section

### Change Colors
Update color codes in `reportService.js`:
- Factures (Blue): `[66, 133, 244]`
- Articles (Green): `[52, 168, 83]`
- Categories (Gold): `[251, 188, 4]`

### Adjust Table Display
Modify slice values to show more/fewer items:
```javascript
factures.slice(0, 10)      // Change 10 to show more/fewer items
articles.slice(0, 10)      // Change 10 to show more/fewer items
categories.slice(0, 15)    // Change 15 to show more/fewer items
```

## Future Enhancements

- [ ] Add filters for specific categories or statuses
- [ ] Include charts and statistics
- [ ] Add email export functionality
- [ ] Multi-format export (Excel, CSV)
- [ ] Schedule automatic report generation
- [ ] Custom report templates
- [ ] Add financial totals and calculations
- [ ] Include images/logos in PDF header

## Troubleshooting

### PDF Not Downloading
- Check browser console for errors
- Ensure pop-ups are allowed in browser
- Try different browser if issue persists

### Missing Data in Report
- Verify API endpoints are accessible
- Check if data exists for the selected date range
- Ensure user has proper permissions to access data

### Layout Issues in PDF
- Some characters may not display if PDF font doesn't support them
- Use French characters (à, é, ç, etc.) which are supported
- Adjust content by modifying table headers in `reportService.js`

## Performance Notes

- Reports can handle up to thousands of records
- Large reports may take a few seconds to generate
- PDF file size is typically 100-500 KB depending on data volume
- API calls are parallelized for better performance
