// src/routes/api/get-metadata.js

const { createSuccessResponse, createErrorResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');

module.exports = async (req, res) => {
  const { id } = req.params;
  logger.debug({ ownerId: req.user, id }, 'GET /v1/fragments/:id/metadata request received');

  let fragment;
  try {
    fragment = await Fragment.byId(req.user, id);
    res.status(200).json(createSuccessResponse({ fragment }));
  } catch (err) {
    // byId() throws if there's no fragment with this id for this user
    logger.warn({ ownerId: req.user, id, err: err.message }, 'fragment not found');
    return res.status(404).json(createErrorResponse(404, 'fragment not found'));
  }
};
