module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    title: { type: 'String' },
    description: { type: 'String' },
    receiver_id: { type: 'string' },
    is_read: { type: 'boolean', default: false },
    logo: { type: 'string' },
    type: {
      type: 'string',
      enum: ['seller', 'buyer', 'oxAdmin', 'cpAdmin'],
    },
    route_key: {
      type: 'string',
      enum: ['transaction-history', 'organisation-settings', 'all-outcomes'],
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};
