const router = require('express').Router();
const { getPrisma } = require('../prisma/client');
const { authMiddleware } = require('../middleware/auth.middleware');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../../uploads/avatars');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, req.user.id + '-' + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => file.mimetype.startsWith('image/') ? cb(null, true) : cb(new Error('Images only'))
});

router.use(authMiddleware);

// Serve uploaded avatars
router.use('/avatars', require('express').static(uploadDir));

// Update profile
router.patch('/me', async (req, res, next) => {
  try {
    const { name, phone, gender, bio, phonePrivacy } = req.body;
    const prisma = getPrisma();
    const data = {};
    if (name !== undefined) data.name = name;
    if (phone !== undefined) data.phone = phone;
    if (gender !== undefined) data.gender = gender;
    if (bio !== undefined) data.bio = bio;
    if (phonePrivacy !== undefined) data.phonePrivacy = phonePrivacy;
    const user = await prisma.user.update({
      where: { id: req.user.id }, data,
      select: { id:true, name:true, email:true, phone:true, avatarUrl:true, gender:true, bio:true, phonePrivacy:true }
    });
    res.json({ user });
  } catch (err) { next(err); }
});

// Upload avatar
router.post('/me/avatar', upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    const avatarUrl = baseUrl + '/api/users/avatars/' + req.file.filename;
    const prisma = getPrisma();
    const user = await prisma.user.update({
      where: { id: req.user.id }, data: { avatarUrl },
      select: { id:true, name:true, avatarUrl:true }
    });
    res.json({ user, avatarUrl });
  } catch (err) { next(err); }
});

module.exports = router;
