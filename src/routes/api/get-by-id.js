// src/routes/api/get-by-id.js

const { createErrorResponse } = require('../../response');
const { Fragment } = require('../../model/fragment');
const logger = require('../../logger');
const sharp = require('sharp');
const { parse } = require('csv-parse/sync');
const yaml = require('js-yaml');
const markdownit = require('markdown-it');
const md = markdownit();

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
    const type = req.accepts(fragment.formats);
    res.vary('Accept');
    if (!type) {
      logger.warn({ id, accept: req.get('Accept') }, 'no acceptable format for fragment');
      return res.status(406).json(createErrorResponse(406, 'Not supported type'));
    }
    if (type === 'text/html' && fragment.mimeType === 'text/markdown') {
      const html = md.render(data.toString());
      res.set('Content-Type', 'text/html');
      return res.status(200).send(html);
    }
    if (fragment.mimeType === 'text/csv' && type === 'application/json') {
      const rows = parse(data.toString(), { columns: true });
      return res.status(200).json(rows);
    }
    if (fragment.mimeType === 'application/json' && type === 'application/yaml') {
      const yamlText = yaml.dump(JSON.parse(data.toString()));
      res.set('Content-Type', type);
      return res.status(200).send(yamlText);
    }
    if (fragment.mimeType.startsWith('image/') && type !== fragment.mimeType) {
      const format = type.split('/')[1];
      const image = await sharp(data).toFormat(format).toBuffer();
      res.set('Content-Type', type);
      return res.status(200).send(image);
    }
    res.set('Content-Type', type);
    res.status(200).send(data);
  } catch (err) {
    logger.error({ err, id }, 'unable to read fragment data');
    res.status(500).json(createErrorResponse(500, 'unable to read fragment data'));
  }
};
