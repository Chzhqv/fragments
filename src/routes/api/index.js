// src/routes/api/index.js
const express = require('express');
const contentType = require('content-type');
const { Fragment } = require('../../model/fragment');

// API endpoints
const router = express.Router();

const rawBody = () =>
  express.raw({
    inflate: true,
    limit: '5mb',
    type: (req) => {
      try {
        // content-type v2 parses a header string, not the whole req object
        const { type } = contentType.parse(req.headers['content-type']);
        return Fragment.isSupportedType(type);
      } catch {
        // Missing or malformed Content-Type header, leave the body unparsed
        return false;
      }
    },
  });

router.get('/fragments', require('./get'));
router.get('/fragments/:id', require('./get-by-id'));
router.get('/fragments/:id/metadata', require('./get-metadata'));
router.post('/fragments', rawBody(), require('./post'));
router.delete('/fragments/:id', require('./delete'));
router.put('/fragments/:id', rawBody(), require('./update'));
module.exports = router;
