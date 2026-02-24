module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    assignee: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
      },
    },
    created_by: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
      },
    },
    updated_by: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
      },
    },
    organisation: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        type: { type: 'string' },
        is_deleted: { type: 'boolean' },
      },
    },
    type: {
      type: 'string',
      enum: ['TypeA', 'TypeB'],
    },
    task_open_date: { type: 'string', format: 'date-time' },
    status: {
      type: 'string',
      enum: ['order-initiated', 'initiated', 'rejected', 'settled'],
    },
    last_updated_date: { type: 'string', format: 'date-time' },
    invoice_doc: { type: 'string' },
    program: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
  },
};
