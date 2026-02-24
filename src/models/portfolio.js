module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    organisation: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        is_deleted: { type: 'boolean' },
      },
    },
    created_by: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string', format: 'email' },
      },
    },
    isDefault: { type: 'boolean' },
    name: { type: 'string' },
    producer_annual_revenue: { type: 'number' },
    producer_footprint: { type: 'string' },
    description: { type: 'string' },
    additional_preference: { type: 'string' },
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
    beneficiary_info: {
      type: 'object',
      properties: {
        type: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
        classification: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
      },
    },
    impact_area_info: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        code: { type: 'string' },
        sub_impacts: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              code: { type: 'string' },
            },
          },
        },
      },
    },
    program: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};
