module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    channel_partner: {
      id: { type: 'string' },
      name: { type: 'string' },
      url: { type: 'string' },
      email: { type: 'string' },
    },
    account_requested_by: {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
    },
    latest_status_updated_by: {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
    },
    approved_by: {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
    },
    assigned_admin: {
      id: { type: 'string' },
      name: { type: 'string' },
      email: { type: 'string', format: 'email' },
    },
    title: { type: 'string' },
    expense_classification: { type: 'string' },
    description: { type: 'string' },
    status: {
      type: 'string',
      enum: ['active', 'inActive'],
    },
    type: {
      type: 'string',
      enum: ['seller', 'buyer'],
    },
    tax_id: { type: 'string' },
    logo: { type: 'string' },
    preferred_address: { type: 'string' },
    website: { type: 'string' },
    diversity_policy_description_doc: { type: 'string' },
    footprint: { type: 'string' },
    annual_revenue: { type: 'number' },
    diligence_expiration_date: { type: 'string', format: 'date' },
    safeguard_policy_doc: { type: 'string' },
    budget: { type: 'number' },
    account_request_date: { type: 'string', format: 'date' },
    account_approval_date: { type: 'string', format: 'date' },
    diligence_expired_notification_sent: { type: 'boolean', default: false },
    latest_status: {
      type: 'string',
      enum: [
        'pending',
        'approved',
        'rejected',
        'in-review',
        'renew-diligence',
        'diligence-expired',
        'in-active',
      ],
    },
    latest_status_date: { type: 'string', format: 'date' },
    additional_preference: { type: 'string' },
    is_deleted: { type: 'boolean' },
    ig_id: { type: 'string' },
    onboarding_stage: { type: 'number' },
    onboarding_status: { type: 'string' },
    preferred_location: {
      type: 'array',
      properties: {
        country: { type: 'string' },
        regions: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
      },
    },
    location: {
      type: 'object',
      properties: {
        country: { type: 'string' },
        region: { type: 'string' },
        city: { type: 'string' },
      },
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
    entity_type_data: {
      type: 'object',
      properties: {
        entity_type: { type: 'string' },
        entity_value: { type: 'string' },
      },
    },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
    first_verified_date: { type: 'string', format: 'date-time' },
    status_history: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          status: { type: 'string' },
          updated_at: { type: 'string', format: 'date-time' },
          updated_by: {
            id: { type: 'string' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
          },
        },
      },
    },
  },
};
