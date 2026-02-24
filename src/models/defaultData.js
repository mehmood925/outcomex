module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    key: { type: 'string' },
    data: {
      oneOf: [
        {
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
        {
          type: 'object',
          properties: {
            type: { type: 'string' },
            classification: { type: 'string' },
            sub_classification: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        {
          type: 'object',
          properties: {
            id: { type: 'string' },
            question: { type: 'string' },
            answer: { type: 'string' },
          },
        },
        {
          type: 'object',
          properties: {
            name: { type: 'string' },
            code: { type: 'string' },
          },
        },
        {
          // entity type
          type: 'object',
          properties: {
            name: { type: 'string' },
            entity_values: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
          },
        },
        {
          // role
          type: 'object',
          properties: {
            title: { type: 'string' },
            permissions: {
              type: 'array',
              items: { type: 'string' },
            },
          },
        },
        {
          // permission
          type: 'object',
          properties: {
            title: { type: 'string' },
            id: { type: 'number' },
          },
        },
        {
          // outcome
          type: 'object',
          properties: {
            id: { type: 'number' },
            title: { type: 'string' },
            description: { type: 'string' },
            qualifier: {
              type: 'array',
              items: {
                type: 'string',
              },
            },
            definition: {
              type: 'string',
            },
            impact_area_info: {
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
            beneficiary_info: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  classification: {
                    type: 'string',
                  },
                  type: {
                    type: 'string',
                  },
                  sub_classification: {
                    type: 'array',
                    items: {
                      type: 'string',
                    },
                  },
                },
              },
            },
          },
        },
      ],
    },
  },
};
