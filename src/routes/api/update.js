const { Fragment } = require('../../model/fragment');
const { createErrorResponse, createSuccessResponse } = require('../../response');
const logger = require('../../logger');
const contentType = require('content-type');

module.exports = async (req, res) => {
  const { id } = req.params;
  const type = req.get('Content-Type');
  logger.debug({ ownerId: req.user, id, type }, 'PUT /v1/fragments/:id request received');

  if (!Buffer.isBuffer(req.body)) {
    logger.warn({ type }, 'unsupported Content-Type for existing fragment');
    return res.status(415).json(createErrorResponse(415, `unsupported Content-Type: ${type}`));
  }

  let fragment;
  try {
    fragment = await Fragment.byId(req.user, id);
  } catch (err) {
    logger.warn({ ownerId: req.user, id, err: err.message }, 'fragment not found');
    return res.status(404).json(createErrorResponse(404, 'fragment not found'));
  }
  if (fragment.mimeType !== contentType.parse(type).type) {
    logger.warn({ ownerId: req.user, id }, 'new fragment type differs');
    return res.status(400).json(createErrorResponse(400, 'new fragment type is different'));
  }

  try {
    await fragment.setData(req.body);
    return res.status(200).json(createSuccessResponse({ fragment }));
  } catch (err) {
    logger.error({ err, id }, 'unable to set fragment data');
    res.status(500).json(createErrorResponse(500, 'unable to set fragment data'));
  }
};
