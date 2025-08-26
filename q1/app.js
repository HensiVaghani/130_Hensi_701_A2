const express = require('express');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');

const app = express();

// Set up EJS
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Multer configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === 'profilePic') {
            cb(null, './uploads/profile');
        } else {
            cb(null, './uploads/others');
        }
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png'];
        if (allowed.includes(file.mimetype)) cb(null, true);
        else cb(new Error('Only jpg/png files are allowed'));
    }
}).fields([
    { name: 'profilePic', maxCount: 1 },
    { name: 'otherPics', maxCount: 3 }
]);

// Routes
app.get('/', (req, res) => {
    res.render('form', { errors: {}, data: {} });
});

app.post('/register', upload, [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Invalid email'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
        if (value !== req.body.password) throw new Error('Passwords do not match');
        return true;
    }),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('hobbies').isArray({ min: 1 }).withMessage('At least one hobby must be selected')
], (req, res) => {
    const errors = validationResult(req);
    const data = req.body;

    if (!errors.isEmpty()) {
        return res.render('form', { errors: errors.mapped(), data });
    }

    const profilePic = req.files['profilePic'] ? req.files['profilePic'][0] : null;
    const otherPics = req.files['otherPics'] || [];

    // Save submitted data to file
    const userData = `
Username: ${data.username}
Email: ${data.email}
Gender: ${data.gender}
Hobbies: ${data.hobbies.join(', ')}
    `;

    const filePath = path.join(__dirname, 'uploads', 'user_data.txt');
    fs.writeFileSync(filePath, userData);

    res.render('success', {
        data,
        profilePic,
        otherPics,
        downloadLink: '/download/user_data.txt'
    });
});

// Download Route
app.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filepath = path.join(__dirname, 'uploads', filename);
    res.download(filepath);
});

app.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});
