const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const { connectDB, sql } = require('./db');

const app = express();

// Create uploads folder if it doesn't exist
const uploadPath = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

// Configure image storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

// Allow only image files
const upload = multer({
    storage: storage,

    limits: {
        fileSize: 1 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG and WebP images are allowed.'));
        }
    }
});

// Make uploaded images accessible
app.use('/uploads', express.static(uploadPath));

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.send("FindIt Backend is Running!");
});

// GET: Fetch all reports
app.get('/api/reports', async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request().query(`
            SELECT *
            FROM dbo.Reports
            ORDER BY createdAt DESC
        `);

        res.json(result.recordset);
    }
    catch (err) {
        console.log("GET REPORTS ERROR:", err.message);
        res.status(500).json({
            message: "Unable to fetch reports"
        });
    }
});


app.get('/api/reports/:id', async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                SELECT *
                FROM Reports
                WHERE reportId = @id
            `);

        if (result.recordset.length === 0) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json(result.recordset[0]);
    }
    catch (err) {
        console.log("FETCH REPORT ERROR:", err.message);

        res.status(500).json({
            message: "Failed to fetch report"
        });
    }
});


// DELETE: Remove a report
app.delete('/api/reports/:id', async (req, res) => {
    try {
        const pool = await connectDB();

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query(`
                DELETE FROM dbo.Reports
                WHERE reportId = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report deleted successfully!"
        });
    }
    catch (err) {
        console.log("DELETE REPORT ERROR:", err.message);

        res.status(500).json({
            message: "Unable to delete report"
        });
    }
});

// PUT: Update an existing report
app.put('/api/reports/:id', async (req, res) => {
    try {
        const pool = await connectDB();

        const {
            reportType,
            itemName,
            category,
            location,
            incidentDate,
            incidentTime,
            description,
            contactName,
            phoneNumber
        } = req.body;

        if (
            !reportType || !itemName || !category ||
            !location || !incidentDate || !contactName ||
            !phoneNumber
        ) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .input('reportType', sql.NVarChar(10), reportType)
            .input('itemName', sql.NVarChar(100), itemName)
            .input('category', sql.NVarChar(50), category)
            .input('location', sql.NVarChar(200), location)
            .input('incidentDate', sql.VarChar(10), incidentDate)
            .input('incidentTime', sql.VarChar(8), incidentTime || null)
            .input('description', sql.NVarChar(sql.MAX), description || null)
            .input('contactName', sql.NVarChar(100), contactName)
            .input('phoneNumber', sql.NVarChar(15), phoneNumber)
            .query(`
                UPDATE dbo.Reports
                SET
                    reportType = @reportType,
                    itemName = @itemName,
                    category = @category,
                    location = @location,
                    incidentDate = @incidentDate,
                    incidentTime = @incidentTime,
                    description = @description,
                    contactName = @contactName,
                    phoneNumber = @phoneNumber
                WHERE reportId = @id
            `);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: "Report not found"
            });
        }

        res.json({
            message: "Report updated successfully!"
        });

    } catch (err) {
        console.log("UPDATE REPORT ERROR:", err.message);

        res.status(500).json({
            message: "Unable to update report"
        });
    }
});

// POST: Create a new report

app.post(
    '/api/reports',

    // Receive image using Multer
    (req, res, next) => {
        upload.single('image')(req, res, (err) => {
            if (err) {
                return res.status(400).json({
                    message: err.message
                });
            }

            next();
        });
    },

    async (req, res) => {
        try {
            const {
                reportType,
                itemName,
                category,
                location,
                incidentDate,
                incidentTime,
                description,
                contactName,
                phoneNumber
            } = req.body;

            // Basic validation
            if (
                !reportType ||
                !itemName ||
                !category ||
                !location ||
                !incidentDate ||
                !contactName ||
                !phoneNumber
            ) {
                return res.status(400).json({
                    message: "Please fill in all required fields"
                });
            }

            if (!['Lost', 'Found'].includes(reportType)) {
                return res.status(400).json({
                    message: "Report type must be Lost or Found"
                });
            }

            // Get uploaded image path
            const imageUrl = req.file
                ? `/uploads/${req.file.filename}`
                : null;

            const pool = await connectDB();

            const result = await pool.request()
                .input('reportType', sql.NVarChar(10), reportType)
                .input('itemName', sql.NVarChar(100), itemName)
                .input('category', sql.NVarChar(50), category)
                .input('location', sql.NVarChar(200), location)
                .input('incidentDate', sql.VarChar(10), incidentDate)
                .input('incidentTime', sql.VarChar(8), incidentTime || null)
                .input('description', sql.NVarChar(sql.MAX), description || null)
                .input('contactName', sql.NVarChar(100), contactName)
                .input('phoneNumber', sql.NVarChar(15), phoneNumber)
                .input('imageUrl', sql.NVarChar(500), imageUrl)
                .query(`
                        INSERT INTO dbo.Reports (
                            reportType,
                            itemName,
                            category,
                            location,
                            incidentDate,
                            incidentTime,
                            description,
                            imageUrl,
                            contactName,
                            phoneNumber
                        )
                        OUTPUT INSERTED.*
                        VALUES (
                            @reportType,
                            @itemName,
                            @category,
                            @location,
                            CONVERT(DATE, @incidentDate, 23),
                            TRY_CONVERT(TIME, @incidentTime),
                            @description,
                            @imageUrl,
                            @contactName,
                            @phoneNumber
                        )
                `);

            res.status(201).json({
                message: "Report submitted successfully!",
                report: result.recordset[0]
            });

        } catch (err) {
            console.log("POST REPORT ERROR:", err.message);

            res.status(500).json({
                message: "Unable to submit report"
            });
        }
    }
);


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
