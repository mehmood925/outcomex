module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    user: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string' },
      },
    },
    user_organisation: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        title: { type: 'string' },
        is_deleted: { type: 'boolean' },
      },
    },
    updated_by: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        email: { type: 'string' },
      },
    },
    status: {
      type: 'string',
      enum: ['order-initiated', 'cancelled', 'settled'],
    },
    settlement_date: {
      type: 'string',
      format: 'date-time',
    },
    archive_date: {
      type: 'string',
      format: 'date-time',
    },
    order_date: {
      type: 'string',
      format: 'date-time',
    },
    invoice_doc: {
      type: 'string',
      format: 'date-time',
    },
    isOutcomeTransferOrder: { type: 'boolean', default: false },
    isNormalOrder: { type: 'boolean', default: false },
    program: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          units_purchased: { type: 'number' },
          ppo: { type: 'number' },
          title: { type: 'string' },
          purchase_date: { type: 'string', format: 'date' },
          organisation: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              title: { type: 'string' },
              description: { type: 'string' },
              is_deleted: { type: 'boolean' },
            },
          },
          channel_partner: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
              url: { type: 'string' },
            },
          },
          producer: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              email: { type: 'string', format: 'email' },
              annual_revenue: { type: 'number' },
              footprint: { type: 'string' },
            },
          },
          program_primary_focus_area: {
            type: 'string',
          },
          program_primary_impact_area: {
            type: 'string',
          },
          secondary_impact_area_name: {
            type: 'array',
            items: { type: 'string' },
          },
          secondary_focus_area_name: {
            type: 'array',
            items: { type: 'string' },
          },
          beneficiary_type: {
            type: 'string',
          },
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
                title: { type: 'string' },
                regions: {
                  type: 'array',
                  items: { type: 'string' },
                },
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
    },
    order: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          units_purchased: { type: 'number' },
          total_price: { type: 'number' },
        },
      },
    },
    updatedByName: {
      type: 'string',
    },
    lastUpdatedDate: {
      type: 'string',
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
};
