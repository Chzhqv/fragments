// src/routes/api/delete.js

const { createErrorResponse,  createSuccessResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');

module.exports = async (req, res) => {
  const { id } = req.params;
  logger.debug({ ownerId: req.user, id }, 'DELETE /v1/fragments/:id request received');

  try {
    await Fragment.byId(req.user, id);
  } catch (err) {
    logger.warn({ ownerId: req.user, id, err: err.message }, 'fragment not found');
    return res.status(404).json(createErrorResponse(404, 'fragment not found'));
  }

  try {
    await Fragment.delete(req.user, id);
    return res.status(200).json(createSuccessResponse());
  } catch (err) {
    logger.error({ err, id }, 'unable to delete fragment data');
    res.status(500).json(createErrorResponse(500, 'unable to delete fragment data'));
  }
};
