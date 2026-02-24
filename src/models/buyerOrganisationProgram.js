module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    buyer_organisation: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        is_deleted: { type: 'boolean' },
      },
    },
    program: {
      type: 'array',
      items: {
        id: { type: 'string' },
        buyer: {
          type: 'array',
          items: {
            id: { type: 'string' },
            purchases: {
              type: 'array',
              items: {
                no_of_units: { type: 'number' },
                cost: { type: 'number' },
                date: { type: 'string', format: 'date' },
              },
            },
          },
        },
        total_outcome: { type: 'number' },
        total_spending: { type: 'number' },
        portfolio: {
          type: 'array',
          items: {
            id: { type: 'string' },
          },
        },
        title: { type: 'string' },
        description: { type: 'string' },
        channel_partner: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
            url: { type: 'string' },
          },
        },
        producer_organisation: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            annual_revenue: { type: 'number' },
            footprint: { type: 'string' },
            is_deleted: { type: 'boolean' },
          },
        },
        program_primary_focus_area: { type: 'string' },
        program_primary_impact_area: { type: 'string' },
        secondary_impact_area_name: {
          type: 'array',
          items: { type: 'string' },
        },
        secondary_focus_area_name: {
          type: 'array',
          items: { type: 'string' },
        },
        beneficiary_type: { type: 'string' },
        beneficiary_age_percentage: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              key: { type: 'string' },
              value: { type: 'number' },
            },
          },
        },
        beneficiary_ethnicity_percentage: {
          type: 'object',
          properties: {
            key: { type: 'string' },
            value: { type: 'number' },
          },
        },
        beneficiary_other_percentage: {
          type: 'object',
          properties: {
            key: { type: 'string' },
            value: { type: 'number' },
          },
        },
        beneficiary_gender_percentage: {
          type: 'object',
          properties: {
            key: { type: 'string' },
            value: { type: 'number' },
          },
        },
        location: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              country: { type: 'string' },
            },
          },
        },
        program_primary_outcome_name: {
          type: 'string',
        },
        secondary_outcome_name: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
      },
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};
