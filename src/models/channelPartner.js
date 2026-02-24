module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    role: { type: 'string' },
    name: { type: 'string' },
    email: { type: 'string', format: 'email' },
    password: { type: 'string' },
    url: { type: 'string' },
    preferred_location: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          country: { type: 'string' },
          regions: {
            type: 'array',
            items: { type: 'string' },
          },
        },
      },
    },
    impact_area_info: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'number' },
          title: { type: 'string' },
          description: { type: 'string' },
          code: { type: 'string' },
          sub_impacts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'number' },
                title: { type: 'string' },
                description: { type: 'string' },
                code: { type: 'string' },
              },
            },
          },
        },
      },
    },
    beneficiary_info: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: 'string',
          classification: 'string',
          sub_classification: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
        },
      },
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};
