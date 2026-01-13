import Report from '~/server/models/Report'
import slugify from 'slugify'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const reportId = query.report as string

  if (!reportId) {
    throw createError({ statusCode: 400, message: 'Report ID is required' })
  }

  try {
    const report = await Report.findById(reportId)

    if (!report) {
      throw createError({ statusCode: 404, message: 'Report not found' })
    }

    const config = useRuntimeConfig()
    const logo = `${config.public.storageBucketUrl || ''}/uploads/images/logo-terrakrya.png`
    const currentDate = new Date()
    const day = currentDate.getDate().toString().padStart(2, '0')
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0')
    const year = currentDate.getFullYear()
    const slug = slugify(report.title, { lower: true })

    const html = `<!DOCTYPE html>
<html>
<head>
    <title>${slug}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Dosis&family=Quicksand:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body {font-family: 'Dosis', sans-serif;color: #514741; padding: 20px; max-width: 900px; margin: 0 auto;}
        h1, h2, h3 {font-weight: bold;}
        #title { text-align:center; width:100%; display:block; margin-bottom:50px }
        img{max-width:100%}
        #logo { width: 400px; margin: 0 auto; display:block}
        #logo-footer { width: 200px }
        hr { display:block; height:2px; background:#ccc; border:0; margin:30px 0}
        @media print {
          body { padding: 0; }
        }
    </style>
</head>
<body>
  <img src="${logo}" id="logo" onerror="this.style.display='none'">
  <h1 id="title">${report.title}</h1>
  ${report.html}
  <br />
  <p>Alto Paraiso de Goias - GO, ${day}/${month}/${year}</p>
  <img src="${logo}" id="logo-footer" onerror="this.style.display='none'">
</body></html>`

    setResponseHeader(event, 'Content-Type', 'text/html; charset=utf-8')
    return html
  } catch (error: any) {
    throw createError({ statusCode: 500, message: error.message })
  }
})
