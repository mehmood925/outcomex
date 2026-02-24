const axios = require('axios');
const { createOrganisationInfo } = require('../data/text/organisationData');
const {
  IG_GET_PROGRAM_API,
  COSMOS_DB,
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  APPROVED,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');

const getOrganisations = (apiUrl) =>
  new Promise((resolve, reject) => {
    axios
      .post(apiUrl)
      .then((response) => {
        if (response?.data && response.data.length > 0) {
          resolve(response?.data);
        } else {
          reject(response);
        }
      })
      .catch((error) => {
        // console.log('error in get organisations from IG');
        reject(error);
      });
  });
const seedOrganisations = async (client) => {
  try {
    const apiUrl = await getSecretFromKeyVault(IG_GET_PROGRAM_API);
    const cosmosDB = await getSecretFromKeyVault(COSMOS_DB);
    const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
    const organisations = await getOrganisations(apiUrl);
    const database = client.database(cosmosDB);
    const container = database.container('organisation');
    const baseURL = await getSecretFromKeyVault(BASE_URL);
    const organisationInfo = createOrganisationInfo(baseURL, storageConName);
    let promiseList = [];
    promiseList = organisations.map(
      (organisation) =>
        new Promise((resolve) => {
          try {
            const matchedInfo = organisationInfo.find(
              (info) => info.title === organisation.organization_name
            );
            const item = {
              id: organisation.organizationid,
              title: organisation.organization_name,
              description: matchedInfo.description,
              logo: matchedInfo.logo,
              status: APPROVED,
              tax_id: organisation.tax_data.tax_id,
              preferred_address: organisation.organization_address,
              website: matchedInfo?.website,
              diversity_policy_description_doc: organisation.diversity_policy,
              footprint: matchedInfo.footprint,
              annual_revenue: matchedInfo.annual_revenue,
              account_approval_date: new Date(),
              latest_status: APPROVED,
              latest_status_date: new Date(),
              diligence_expiration_date: new Date(),
              onboarding_stage: 1,
              onboarding_status: 'completed',
              ig_id: organisation.organization_uuid,
              type: 'seller',
              first_verified_date: new Date(),
              is_deleted: false,
              preferred_location: [
                {
                  country: organisation.organization_country,
                  regions: [organisation.organization_city],
                },
              ],
              location: {
                country: organisation.organization_country,
                region: organisation.organization_state,
                city: organisation.organization_city,
              },
              impact_area_info: [
                {
                  sub_impacts: [
                    {
                      id: organisation.program_focus_area_info
                        .program_primary_focus_area_id,
                      title:
                        organisation.program_focus_area_info
                          .program_primary_focus_area,
                      code: organisation.program_focus_area_info
                        .program_primary_focus_area_code,
                    },
                  ],
                  title:
                    organisation.program_focus_area_info
                      .program_primary_impact_area,
                  id: organisation.program_focus_area_info
                    .program_primary_impact_area_id,
                  code: organisation.program_focus_area_info
                    .program_primary_impact_area_code,
                },
              ],
              entity_type_data: {
                entity_type: matchedInfo.entityType,
                entity_value: null,
              },
            };
            container.items.upsert(item);
          } catch (e) {
            // console.log(e);
          }
          resolve();
        })
    );
    await Promise.all(promiseList);
    // console.log('Organisations seeded');
  } catch (e) {
    // console.log(e);
  }
};
module.exports = { seedOrganisations };
