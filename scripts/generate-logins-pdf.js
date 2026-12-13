import fs from 'fs'
import path from 'path'
import PDFDocument from 'pdfkit'

const doc = new PDFDocument({
  size: 'A4',
  margin: 40
})

const outputPath = path.resolve(process.cwd(), 'Medical_Equipment_ERP_All_Logins.pdf')
const writeStream = fs.createWriteStream(outputPath)
doc.pipe(writeStream)

// ── Colors ──
const primaryColor = '#4f46e5'
const purpleColor = '#9333ea'
const amberColor = '#d97706'
const greenColor = '#059669'
const skyColor = '#0284c7'
const slateText = '#475569'

// ── Header Banner ──
doc.rect(40, 36, 515, 62).fill('#1e1b4b')
doc.fillColor('#ffffff').fontSize(17).font('Helvetica-Bold').text('MEDICAL EQUIPMENT ERP SYSTEM', 55, 48)
doc.fillColor('#a5b4fc').fontSize(9.5).font('Helvetica').text('Updated Production Login Credentials & Branch Hierarchy Directory', 55, 70)
doc.fillColor('#cbd5e1').fontSize(8).font('Helvetica').text(`Generated: ${new Date().toISOString().slice(0, 10)}  •  Confidential — Authorized Personnel Only`, 55, 84)

let y = 114

// ── Section 1: Peshawar HQ (SuperAdmin) ──
y = drawSection(
  y,
  '1. PESHAWAR HEAD OFFICE — SUPERADMIN HQ',
  'Master authority over all branches, financial reconciliations, stock transfers, and audit logs.',
  purpleColor,
  [
    { name: 'Alexander Sterling (HQ)', role: 'SuperAdmin — Chief Operations Officer', email: 'peshawar.ho@nexis.com', pass: 'PshHQ#9427!Nx', branch: 'Peshawar' },
    { name: 'Alexander Sterling', role: 'SuperAdmin — Global COO', email: 'superadmin@nexis.com', pass: 'SupAdm#8364!Nx', branch: 'Peshawar' }
  ]
)

// ── Section 2: Peshawar Workshop ──
y = drawSection(
  y,
  '2. PESHAWAR WORKSHOP — BIOMEDICAL & WARRANTY DEPOT',
  'Equipment repairs, job cards, spare parts inventory, and warranty lifecycle tracking.',
  amberColor,
  [
    { name: 'Engr. Tariq Mehmood', role: 'Lead Biomedical & Workshop Engineer', email: 'workshop.peshawar@nexis.com', pass: 'WksPsh#7152!Nx', branch: 'Peshawar Wks' },
    { name: 'Engr. Tariq Mehmood', role: 'Lead Biomedical & Workshop Engineer', email: 'peshawar.workshop@nexis.com', pass: 'PshWks#6849!Nx', branch: 'Peshawar Wks' }
  ]
)

// ── Section 3: Lahore Branch ──
y = drawSection(
  y,
  '3. LAHORE BRANCH DEPOT — PUNJAB NORTH SALES',
  'Punjab North regional equipment sales, warehousing, and ultrasound department.',
  primaryColor,
  [
    { name: 'Marcus Vance', role: 'Senior Sales Executive (Lahore)', email: 'sales@nexis.com', pass: 'LhrSal#5291!Nx', branch: 'Lahore' },
    { name: 'Usman Tariq', role: 'Ultrasound Sales Officer (Lahore)', email: 'sales.lahore2@nexis.com', pass: 'LhrUs#4738!Nx', branch: 'Lahore' }
  ]
)

// ── Section 4: Multan Branch ──
y = drawSection(
  y,
  '4. MULTAN BRANCH DEPOT — PUNJAB SOUTH SALES',
  'Punjab South sales force, aesthetic laser equipment, and container import desk.',
  greenColor,
  [
    { name: 'Bilal Khan', role: 'Senior Sales Executive (Multan)', email: 'sales.multan@nexis.com', pass: 'MltSal#3916!Nx', branch: 'Multan' },
    { name: 'Farhan Ali', role: 'Aesthetic Laser Sales Officer (Multan)', email: 'sales.multan2@nexis.com', pass: 'MltFa#2684!Nx', branch: 'Multan' }
  ]
)

// ── Section 5: Karachi & Islamabad Regional Branches ──
y = drawSection(
  y,
  '5. REGIONAL BRANCH DEPOTS — KARACHI & ISLAMABAD',
  'Specialized territory sales leads for coastal hospital accounts and federal territory.',
  skyColor,
  [
    { name: 'Zubair Ahmed', role: 'Regional Sales Lead (Coastal)', email: 'sales.karachi@nexis.com', pass: 'KhiSal#8543!Nx', branch: 'Karachi' },
    { name: 'Haris Nawaz', role: 'Hospital Key Accounts Lead (Federal)', email: 'sales.islamabad@nexis.com', pass: 'IsbSal#6197!Nx', branch: 'Islamabad' }
  ]
)

// ── Security Note ──
doc.rect(40, y + 8, 515, 42).fill('#fef2f2').stroke('#fecaca')
doc.fillColor('#991b1b').fontSize(8.5).font('Helvetica-Bold').text('SECURITY NOTICE:', 50, y + 16)
doc.fillColor('#7f1d1d').fontSize(7.8).font('Helvetica').text(
  'All legacy demo passwords and master bypasses have been permanently disabled. Each account requires its exact case-sensitive password listed above. Keep this document confidential.',
  50,
  y + 29,
  { width: 495 }
)

// ── Footer ──
doc.rect(40, 765, 515, 28).fill('#f1f5f9')
doc.fillColor('#64748b').fontSize(8).font('Helvetica').text(
  'Protected by Medical Equipment ERP Security Protocol v5.0  •  Strict Credential Verification Enabled',
  45,
  775,
  { align: 'center', width: 505 }
)

function drawSection(startY, title, subtitle, themeCol, rows) {
  doc.fillColor(themeCol).fontSize(11).font('Helvetica-Bold').text(title, 40, startY)
  doc.fillColor(slateText).fontSize(8).font('Helvetica').text(subtitle, 40, startY + 14)
  return drawTable(startY + 28, rows, themeCol) + 18
}

function drawTable(startY, rows, themeCol) {
  // Total width = 515 (40..555)
  const colX = [40, 148, 282, 406, 498]
  const colW = [104, 130, 120, 88, 55]
  const headers = ['NAME', 'ROLE / DESIGNATION', 'EMAIL ADDRESS', 'PASSWORD', 'BRANCH']

  // Header row
  doc.rect(40, startY, 515, 18).fill('#e2e8f0')
  doc.fillColor('#1e293b').fontSize(7.2).font('Helvetica-Bold')
  headers.forEach((h, i) => {
    doc.text(h, colX[i] + 4, startY + 5, { width: colW[i], lineBreak: false })
  })

  let currentY = startY + 18

  rows.forEach((r, idx) => {
    const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc'
    doc.rect(40, currentY, 515, 20).fill(rowBg)
    doc.rect(40, currentY, 515, 20).stroke('#e2e8f0')

    doc.fillColor('#0f172a').fontSize(7.5).font('Helvetica-Bold').text(r.name, colX[0] + 4, currentY + 6, { width: colW[0], lineBreak: false })
    doc.fillColor('#334155').fontSize(7.2).font('Helvetica').text(r.role, colX[1] + 4, currentY + 6, { width: colW[1], lineBreak: false })
    doc.fillColor(themeCol).fontSize(7.2).font('Helvetica-Bold').text(r.email, colX[2] + 4, currentY + 6, { width: colW[2], lineBreak: false })
    doc.fillColor('#0f172a').fontSize(7.8).font('Courier-Bold').text(r.pass, colX[3] + 4, currentY + 6, { width: colW[3], lineBreak: false })
    doc.fillColor('#475569').fontSize(7.2).font('Helvetica').text(r.branch, colX[4] + 4, currentY + 6, { width: colW[4], lineBreak: false })

    currentY += 20
  })

  return currentY
}

doc.end()

writeStream.on('finish', () => {
  console.log('PDF generated successfully at:', outputPath)
})
