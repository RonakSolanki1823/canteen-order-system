import fs from 'fs';
import path from 'path';
const uploadDir = path.join(process.cwd(), 'uploads');
export const handleUpload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success:false, message:'No file uploaded' });
    return res.json({ success:true, filename: req.file.filename, path: req.file.path });
  } catch (err) {
    console.error('Upload error', err);
    return res.status(500).json({ success:false, message:'Upload failed', error: err.message });
  }
};
export const listImages = (req, res) => {
  try {
    fs.readdir(uploadDir, (err, files) => {
      if (err) return res.status(500).json({ success:false, message:'Error reading uploads directory' });
      const imageFiles = files.filter(f => /\.(jpg|jpeg|png|gif)$/i.test(f));
      const images = imageFiles.map(file => ({ filename: file, url: `http://localhost:${process.env.PORT||3000}/uploads/${file}`, uploaded: fs.statSync(path.join(uploadDir, file)).mtime }));
      images.sort((a,b) => b.uploaded - a.uploaded);
      return res.json({ success:true, images });
    });
  } catch (err) {
    console.error('Error fetching images', err);
    return res.status(500).json({ success:false, message:'Error fetching images', error: err.message });
  }
};
