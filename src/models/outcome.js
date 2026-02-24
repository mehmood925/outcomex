module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    definition: { type: 'string' },
    qualifiers: {
      type: 'array',
      items: {
        type: 'string',
      },
    },
    impact_area_info: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          code: { type: 'string' },
          description: { type: 'string' },
          sub_impacts: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                code: { type: 'string' },
                description: { type: 'string' },
              },
            },
          },
        },
      },
    },
  },
};
