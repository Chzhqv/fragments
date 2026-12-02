const { randomUUID } = require('crypto');
const contentType = require('content-type');

// Functions for working with fragment metadata/data using our DB
const {
  readFragment,
  writeFragment,
  readFragmentData,
  writeFragmentData,
  listFragments,
  deleteFragment,
} = require('./data');

// Media types currently support
const imageTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'];
const supportedTypes = [
  'text/plain',
  'text/markdown',
  'text/html',
  'text/csv',
  'application/json',
  'application/yaml',
  ...imageTypes,
];

const validConversions = {
  'text/plain': ['text/plain'],
  'text/markdown': ['text/markdown', 'text/html', 'text/plain'],
  'text/html': ['text/html', 'text/plain'],
  'text/csv': ['text/csv', 'text/plain', 'application/json'],
  'application/json': ['application/json', 'text/plain', 'application/yaml'],
  'application/yaml': ['application/yaml', 'text/plain'],
  'image/png': imageTypes,
  'image/jpeg': imageTypes,
  'image/webp': imageTypes,
  'image/gif': imageTypes,
  'image/avif': imageTypes,
};

class Fragment {
  constructor({ id, ownerId, created, updated, type, size = 0 }) {
    if (!ownerId) {
      throw new Error('ownerId is required');
    }
    if (!type) {
      throw new Error('type is required');
    }
    if (typeof size !== 'number' || size < 0) {
      throw new Error(`size must be a non-negative number, got ${size}`);
    }
    if (!Fragment.isSupportedType(type)) {
      throw new Error(`unsupported type: ${type}`);
    }

    const now = new Date().toISOString();
    this.id = id || randomUUID();
    this.ownerId = ownerId;
    this.created = created || now;
    this.updated = updated || now;
    this.type = type;
    this.size = size;
  }

  /** Get all fragment ids**/
  static async byUser(ownerId, expand = false) {
    const fragments = (await listFragments(ownerId, expand)) || [];
    // Expanded results
    return expand ? fragments.map((fragment) => new Fragment(fragment)) : fragments;
  }

  /** Get a fragment for the user by id; throws if not found */
  static async byId(ownerId, id) {
    const fragment = await readFragment(ownerId, id);
    if (!fragment) {
      throw new Error(`fragment not found: ownerId=${ownerId}, id=${id}`);
    }
    return new Fragment(fragment);
  }

  /** Delete a fragment's metadata and data */
  static delete(ownerId, id) {
    return deleteFragment(ownerId, id);
  }

  /** Save the fragment's metadata, updating its updated time */
  save() {
    this.updated = new Date().toISOString();
    return writeFragment(this);
  }

  /** Get the fragment's data */
  getData() {
    return readFragmentData(this.ownerId, this.id);
  }

  /** Set the fragment's data (must be a Buffer) and update its size */
  async setData(data) {
    if (!Buffer.isBuffer(data)) {
      throw new Error('data must be a Buffer');
    }
    this.size = data.length;
    await this.save();
    return writeFragmentData(this.ownerId, this.id, data);
  }

  /** Mime type without charset, e.g. "text/html; charset=utf-8" -> "text/html" */
  get mimeType() {
    const { type } = contentType.parse(this.type);
    return type;
  }

  /** True if the fragment is a text/* type */
  get isText() {
    return this.mimeType.startsWith('text/');
  }

  /** For each type, the types it can be converted to */
  get formats() {
    return validConversions[this.mimeType];
  }

  /** True if we support this Content-Type (charset is ignored) */
  static isSupportedType(value) {
    try {
      const { type } = contentType.parse(value);
      return supportedTypes.includes(type);
    } catch {
      return false;
    }
  }
}

module.exports.Fragment = Fragment;
