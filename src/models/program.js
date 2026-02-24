module.exports = {
  type: 'object',
  properties: {
    id: { type: 'string' },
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
        url: { type: 'string' },
        email: { type: 'string', format: 'email' },
      },
    },
    igpid: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    initial_units: { type: 'number' },
    program_source: { type: 'string' },
    genome_insight: { type: 'string' },
    reach: { type: 'number' },
    available_units: { type: 'number' },
    status: {
      type: 'string',
      enum: ['listed', 'delisted', 'active', 'deactivated', 'expired'],
    },
    image: { type: 'string' },
    eligibility_type_info: {
      type: 'object',
      properties: {
        program_eligibility_criteria: { type: 'string' },
        program_eligibility_description: { type: 'string' },
        program_type: { type: 'string' },
        program_classification: { type: 'string' },
        program_duration: { type: 'string' },
      },
    },
    sdg: {
      type: 'object',
      properties: {
        program_sdg_name: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
        program_sdg_target: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
      },
    },
    primary_impact_area_info: {
      type: 'object',
      properties: {
        program_primary_focus_area: { type: 'string' },
        program_primary_focus_area_id: { type: 'string' },
        program_primary_focus_area_code: { type: 'string' },
        program_primary_impact_area: { type: 'string' },
        program_primary_impact_area_id: { type: 'string' },
        program_primary_impact_area_code: { type: 'string' },
      },
    },
    primary_outcome_info: {
      type: 'object',
      properties: {
        program_primary_outcome_name: { type: 'string' },
        program_primary_outcome_description: { type: 'string' },
        program_primary_outcome_default_beneficiary: { type: 'string' },
        program_primary_outcome_default_beneficiary_description: {
          type: 'string',
        },
        program_primary_outcome_qualifiers: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
        program_primary_outcome_criterias: {
          type: 'array',
          items: {
            type: 'string',
          },
        },
        program_primary_outcome_impactlanguage: { type: 'string' },
        program_primary_outcome_id: { type: 'string' },
        program_primary_outcome_code: { type: 'string' },
        program_primary_outcome_definition: { type: 'string' },
      },
    },
    program_budget_currency: {
      type: 'object',
      properties: {
        program_original_budget: { type: 'string' },
        program_budget: { type: 'string' },
        program_currency: { type: 'string' },
        program_cpo_currency: { type: 'string' },
        program_original_currency: { type: 'string' },
      },
    },
    program_dates: {
      type: 'object',
      properties: {
        program_start_date: { type: 'string', format: 'date-time' },
        program_end_date: { type: 'string', format: 'date-time' },
        program_first_verified_date: { type: 'string', format: 'date-time' },
        program_last_verified_date: { type: 'string', format: 'date-time' },
        program_registered_date: { type: 'string', format: 'date-time' },
        program_listing_date: { type: 'string', format: 'date-time' },
      },
    },
    activities: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          implementation_detail: { type: 'string' },
          gene_name: { type: 'string' },
          importance: { type: 'number' },
        },
      },
    },
    benchmark: {
      type: 'object',
      properties: {
        program_cpo: { type: 'number' },
        program_efficiency_rate: { type: 'number' },
      },
    },
    secondary_outcome_info: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          secondary_outcome_id: { type: 'string' },
          secondary_outcome_name: { type: 'string' },
          secondary_outcome_description: { type: 'string' },
          secondary_outcome_qualifier: {
            type: 'array',
            items: {
              type: 'string',
            },
          },
          secondary_outcome_definition: { type: 'string' },
        },
      },
    },
    secondary_focus_area_names: {
      type: 'array',
      items: { type: 'string' },
    },
    secondary_impact_area_names: {
      type: 'array',
      items: { type: 'string' },
    },
    validity_score: { type: 'number' },
    evidence_score: { type: 'string' },
    rigor_score: { type: 'number' },
    relevance_score: { type: 'number' },
    intervention_locale: {
      type: 'array',
      items: { type: 'string' },
    },
    physical_settings: {
      type: 'array',
      items: { type: 'string' },
    },
    ethnicity_categories: {
      type: 'array',
      items: { type: 'string' },
    },
    gallery: {
      type: 'array',
      items: { type: 'string' },
    },
    location: {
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
    scorecard_url: { type: 'string' },
    dosage: { type: 'string' },
    frequency: { type: 'string' },
    duration: { type: 'string' },
    beneficiary_type: { type: 'string' },
    beneficiary_overview: { type: 'string' },
    additional_accomplishment: { type: 'string' },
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
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          value: { type: 'string' },
        },
      },
    },
    beneficiary_other_percentage: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          value: { type: 'string' },
        },
      },
    },
    beneficiary_gender_percentage: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          key: { type: 'string' },
          value: { type: 'string' },
        },
      },
    },
    programIntensity: { type: 'string' },
    outcomeAchieved: { type: 'number' },
    nonProfitEvidenceDescription: { type: 'string' },
    video: { type: 'string' },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
    outcomes_expired_notification_sent: { type: 'boolean', default: false },
  },
};
