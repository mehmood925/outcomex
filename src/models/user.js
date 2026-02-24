module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    role: { type: 'string', enum: ['buyer', 'seller', 'cpAdmin', 'oxAdmin'] },
    organisation: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        is_deleted: { type: 'boolean' },
      },
    },
    ig_id: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string', format: 'email' },
    password: { type: 'string' },
    status: {
      type: 'string',
      enum: ['active', 'in-active', 'invited'],
    },
    type: {
      type: 'string',
      enum: ['producer', 'buyer'],
    },
    footprint: { type: 'string' },
    annual_revenue: { type: 'number' },
    joined_date: { type: 'string', format: 'date-time' },
    image: { type: 'string' },
    is_deleted: { type: 'boolean' },
    is_verified: { type: 'boolean' },
    otp: { type: 'string' },
    channel_partner: {
      id: { type: 'string' },
      name: { type: 'string' },
      url: { type: 'string' },
      email: { type: 'string' },
    },
    feedback_list: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          date: { type: 'string', format: 'date-time' },
        },
      },
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
    invited_by: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        role: { type: 'string' },
      },
    },
    last_active: {
      type: 'string',
      format: 'date-time',
    },
    terms_accepted: { type: 'boolean' },
  },
};
