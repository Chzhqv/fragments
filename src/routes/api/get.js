// src/routes/api/get.js

const { createSuccessResponse, createErrorResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');

module.exports = async (req, res) => {
  try {
    const expand = req.query.expand === '1';
    const fragments = await Fragment.byUser(req.user, expand);

    logger.debug({ ownerId: req.user, count: fragments.length }, 'listed fragments');
    res.status(200).json(createSuccessResponse({ fragments }));
  } catch (err) {
    logger.error({ err }, 'unable to list fragments');
    res.status(500).json(createErrorResponse(500, 'unable to list fragments'));
  }
};
