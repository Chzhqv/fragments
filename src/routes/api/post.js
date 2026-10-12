// src/routes/api/post.js

const { createSuccessResponse, createErrorResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');

module.exports = async (req, res) => {
  const type = req.get('Content-Type');
  logger.debug({ ownerId: req.user, type }, 'POST /v1/fragments request received');

  if (!Buffer.isBuffer(req.body)) {
    logger.warn({ type }, 'unsupported Content-Type for new fragment');
    return res.status(415).json(createErrorResponse(415, `unsupported Content-Type: ${type}`));
  }

  try {
    const fragment = new Fragment({ ownerId: req.user, type });
    // setData() also saves the fragment's metadata
    await fragment.setData(req.body);

    // Use API_URL if configured, otherwise fall back to the host the request came in on
    const base = process.env.API_URL || `http://${req.headers.host}`;
    res.location(new URL(`/v1/fragments/${fragment.id}`, base).href);

    logger.info(
      { ownerId: fragment.ownerId, id: fragment.id, size: fragment.size },
      'fragment created'
    );
    res.status(201).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err }, 'unable to create fragment');
    res.status(500).json(createErrorResponse(500, 'unable to create fragment'));
  }
};
