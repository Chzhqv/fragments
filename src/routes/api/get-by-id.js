// src/routes/api/get-by-id.js

const { createErrorResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');

module.exports = async (req, res) => {
  const { id } = req.params;
  logger.debug({ ownerId: req.user, id }, 'GET /v1/fragments/:id request received');

  let fragment;
  try {
    fragment = await Fragment.byId(req.user, id);
  } catch (err) {
    // byId() throws if there's no fragment with this id for this user
    logger.warn({ ownerId: req.user, id, err: err.message }, 'fragment not found');
    return res.status(404).json(createErrorResponse(404, 'fragment not found'));
  }

  try {
    const data = await fragment.getData();
    // Send the raw data back with the fragment's own type, not JSON
    res.set('Content-Type', fragment.type);
    res.status(200).send(data);
  } catch (err) {
    logger.error({ err, id }, 'unable to read fragment data');
    res.status(500).json(createErrorResponse(500, 'unable to read fragment data'));
  }
};
