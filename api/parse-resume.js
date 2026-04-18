export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // For MVP, we accept text/plain content type directly
    // PDF parsing would use a library like pdf-parse in production
    const contentType = req.headers['content-type'] || ''

    if (contentType.includes('text/plain')) {
      const chunks = []
      for await (const chunk of req) {
        chunks.push(chunk)
      }
      const text = Buffer.concat(chunks).toString('utf-8')
      return res.status(200).json({ text })
    }

    // For multipart/form-data (file upload), we'd use formidable or similar
    // Placeholder for PDF parsing integration
    return res.status(200).json({
      text: '',
      note: 'File upload parsing requires server-side PDF library. Use paste text for MVP.',
    })
  } catch (error) {
    console.error('Resume parse error:', error)
    return res.status(500).json({ error: 'Failed to parse resume' })
  }
}
