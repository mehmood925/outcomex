const axios = require('axios');
const outcomeService = require('../service/outcome');
const {
  IG_GET_PROGRAM_API,
  COSMOS_DB,
  BASE_URL,
  STORAGE_CONTAINER_NAME,
  LISTED,
} = require('../constant/constants');
const { getSecretFromKeyVault } = require('../common/keyVaultManager');
const DateUtils = require('../utils/dateUtils');
require('dotenv');

const outcomesHash = {};

function createProgramHash(baseUrl, storageConName) {
  return [
    {
      title: 'Safety and freedom to children in the Philippines',
      gallery: [
        `https://${baseUrl}/${storageConName}/OSEC_Approved_BAN_1845_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/OSEC_BAN_3756_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/OSEC_photo not victim_For Full Use_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/OSEC-JS_20160523_0570-Edit.jpg_2016-Philippines-CybersexTrafficking-Issue_Approved for Full Use_compressed.jpg`,
      ],
      // video: `https://nam11.safelinks.protection.outlook.com/?url=https%3A%2F%2Fvimeo.com%2F508119377&data=05%7C02%7Cizzy%40outcomesx.com%7C2b452c5523c7407c95e708dc2dfcbfdd%7C0949ac44fc4f402883c3f6ebc65e4ada%7C0%7C0%7C638435810975821609%7CUnknown%7CTWFpbGZsb3d8eyJWIjoiMC4wLjAwMDAiLCJQIjoiV2luMzIiLCJBTiI6Ik1haWwiLCJXVCI6Mn0%3D%7C0%7C%7C%7C&sdata=v61Zcn5jXTYMBugOqSwBxy3UiIiadM21SIje1yoE7X8%3D&reserved=0`,
    },
    {
      title: 'Pragati Program',
      gallery: [
        `https://${baseUrl}/${storageConName}/_NSP0258 (1)_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/AHAD6381 (1)_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Pragati_Grad_Jhalawar_2022_compressed.jpeg`,
      ],
      video: 'https://www.youtube.com/embed/j9I1pTXPYI0?si=cAYo5YmQd4OIpbKH',
    },
    {
      title:
        'Financial Literacy Empowerment: Nurturing Indonesian Youth for Tomorrow',
      gallery: [
        `https://${baseUrl}/${storageConName}/Picture 1_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Picture 2_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Picture 3_compressed.jpg`,
      ],
      video: `https://${baseUrl}/${storageConName}/Solve Education!_Video_compressed.mp4`,
    },
    {
      title: 'Quality Education for Refugees',
      gallery: [
        `https://${baseUrl}/${storageConName}/Break time_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Pic 1_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Student Council_compressed.jpg`,
      ],
      video: `https://www.youtube.com/embed/bp0dlmj6QnI?si=aIoYhEX0gnS7N5C9`,
    },
    {
      title: 'Transform Livelihood Training',
      gallery: [
        `https://${baseUrl}/${storageConName}/IMG_7726-7a_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/IMG_7765-11a_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/IMG_7779-13a_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/IMG_7783-14a_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/IMG_7789-15a_compressed.jpg`,
      ],
    },
    {
      title: 'Orphans and vulnerable children into loving families',
      gallery: [
        `https://${baseUrl}/${storageConName}/CFC_Photo_1_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/CFC_Photo_3_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/CFC_Photo_4_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/CFC_Photo_6_compressed.jpg`,
      ],
    },
    {
      title: 'STEP',
      gallery: [
        `https://${baseUrl}/${storageConName}/DSC05549_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/DSC05642_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/DSC07723_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/DSC07742_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/DSC07797_compressed.jpg`,
      ],
    },
    {
      title: 'Udayan Care Skilling & Livelihood Program - Job Skilling',
      gallery: [
        `https://${baseUrl}/${storageConName}/Job Skills Corporate Volunteers 1_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Job Skills Corporate Volunteers_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Job Skills Program Alumni Meet_compressed.jpg`,
      ],
      video: `https://${baseUrl}/${storageConName}/Job Skills Report_compressed.mp4`,
    },
    {
      title: 'Udayan Care Skilling  Program - Digital Literacy',
      gallery: [
        `https://${baseUrl}/${storageConName}/Digital Literacy Computer Lab_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/Digital Literacy_compressed.jpg`,
      ],
      video: `https://${baseUrl}/${storageConName}/Digital Literacy Report_compressed.mp4`,
    },
    {
      title:
        'Supporting Governments with the Provision of Critical Life Saving Vitamin A Supplementation (VAS)',
      gallery: [
        `https://${baseUrl}/${storageConName}/015_NI_Pause_Varanasi_Day 3_2022_DSC3028 - Kel Boop_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/2022_11_01_India_Bal Cabinet_Srishti Bhardwaj (107) - Kel Boop_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/2023_01_31_Indonesia_Adolescent Nutrition_Tanjungsari Public High School_Wawan Buditjahjono (19) - Kel Boop_compressed.jpg`,
      ],
      video: 'https://www.youtube.com/embed/sHp_UTeETL4?si=Nte-LhYU3XYr1WA0',
    },
    {
      title: 'Manyata ',
      gallery: [
        `https://${baseUrl}/${storageConName}/1662707584522 - Preeta Raghunathan_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/WhatsApp Image 2024-04-01 at 10.35.59 PM (1) - Preeta Raghunathan_compressed.jpeg`,
        `https://${baseUrl}/${storageConName}/1662707584468 - Preeta Raghunathan_compressed.jpg`,
        `https://${baseUrl}/${storageConName}/WhatsApp Image 2024-04-01 at 10.35.58 PM (1) - Preeta Raghunathan_compressed.jpeg`,
      ],
    },
  ];
}

const getOutcomes = async () => {
  const outcomes = await outcomeService.getAllOutcomes();
  outcomes
    .map((outcome) => {
      if (!outcomesHash[outcome.title]) {
        outcomesHash[outcome.title] = outcome;
      }
      return null;
    })
    .filter(Boolean);
};

const getPrograms = (apiUrl) =>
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
        // console.log('error in get programs from IG');
        reject(error);
      });
  });

const seedPrograms = async (client) => {
  const apiUrl = await getSecretFromKeyVault(IG_GET_PROGRAM_API);
  const programs = await getPrograms(apiUrl);
  const cosmosDB = await getSecretFromKeyVault(COSMOS_DB);
  const database = client.database(cosmosDB);
  const container = database.container('program');
  const baseURL = await getSecretFromKeyVault(BASE_URL);
  const storageConName = await getSecretFromKeyVault(STORAGE_CONTAINER_NAME);
  const programHash = createProgramHash(baseURL, storageConName);
  await getOutcomes();
  let promiseList = [];
  promiseList = programs.map(
    (program) =>
      /* eslint-disable no-async-promise-executor */
      new Promise(async (resolve) => {
        let activities = [];
        let agePercentage = [];
        let ethnicityPercentage = [];
        let otherPercentage = [];
        let genderPercentage = [];
        const secondaryOutcome = [];
        let location = [];
        if (
          program.program_activities &&
          program.program_activities.length > 0
        ) {
          activities = program.program_activities.map((activity) => ({
            implementation_detail:
              activity.implementation_detail ===
              'We engage a local, trust-worthy and educated youth to deliver our program activities and camp. This youth acts as a teacher, counsellor, supporter and mentor. The mentor works at the grassroots level with the out of school learners who are in the hardest to reach geographies of India with low-to-no access to technology. We are building a network of such mentors who are help deliver our program at scale.'
                ? 'We engage a local, trust-worthy and educated youth to deliver our program activities and camp. This youth acts as a teacher, counsellor, supporter and mentor. The mentor works at the grassroots level with the out of school learners who are in the hardest to reach geographies of India with low-to-no access to technology. We are building a network of such mentors who can help deliver our program at scale.'
                : activity.implementation_detail,
            gene_name: activity.gene_name,
            importance: activity.importance,
          }));
        }
        if (program.program_locations && program.program_locations.length > 0) {
          location = program.program_locations.map((locationData) => ({
            country: Object.keys(locationData)[0],
            region: location[Object.keys(locationData)[0]],
          }));
        }
        if (
          program.beneficiary_info.beneficiary_age_percentage &&
          program.beneficiary_info.beneficiary_age_percentage.length > 0
        ) {
          agePercentage = program.beneficiary_info.beneficiary_age_percentage
            .map((data) => {
              const keys = Object.keys(data);
              if (data[keys[0]] > 0) {
                return {
                  key: keys[0],
                  value: data[keys[0]],
                };
              }
              return null;
            })
            .filter(Boolean);
        }

        if (
          program.beneficiary_info.beneficiary_ethnicity_percentage &&
          program.beneficiary_info.beneficiary_ethnicity_percentage.length > 0
        ) {
          ethnicityPercentage =
            program.beneficiary_info.beneficiary_ethnicity_percentage
              .map((data) => {
                const keys = Object.keys(data);
                if (data[keys[0]] > 0) {
                  return {
                    key: keys[0],
                    value: data[keys[0]],
                  };
                }
                return null;
              })
              .filter(Boolean);
        }

        if (
          program.beneficiary_info.beneficiary_other_percentage &&
          program.beneficiary_info.beneficiary_other_percentage.length > 0
        ) {
          otherPercentage =
            program.beneficiary_info.beneficiary_other_percentage
              .map((data) => {
                const keys = Object.keys(data);
                if (data[keys[0]] > 0) {
                  return {
                    key: keys[0],
                    value: data[keys[0]],
                  };
                }
                return null;
              })
              .filter(Boolean);
        }

        if (
          program.beneficiary_info.beneficiary_gender_percentage &&
          program.beneficiary_info.beneficiary_gender_percentage.length > 0
        ) {
          genderPercentage =
            program.beneficiary_info.beneficiary_gender_percentage
              .map((data) => {
                const keys = Object.keys(data);
                if (data[keys[0]] > 0) {
                  return {
                    key: keys[0],
                    value: data[keys[0]],
                  };
                }
                return null;
              })
              .filter(Boolean);
        }

        if (
          program.program_secondary_outcome_names &&
          program.program_secondary_outcome_names.length > 0
        ) {
          program.program_secondary_outcome_names
            .map((name) => {
              if (outcomesHash[name]) {
                secondaryOutcome.push({
                  secondary_outcome_id: outcomesHash[name]?.id || null,
                  secondary_outcome_name: outcomesHash[name]?.title || null,
                  secondary_outcome_description:
                    outcomesHash[name]?.description || null,
                  secondary_outcome_qualifier:
                    outcomesHash[name]?.qualifiers || null,
                  secondary_outcome_definition:
                    outcomesHash[name]?.definition || null,
                });
              }
              return null;
            })
            .filter(Boolean);
        }
        const item = {
          id: `${program.programid}-${program.id}`,
          producer: {
            id: program.legal_id,
            name: program.contact_name,
            email: program.contact_email,
          },
          organisation: {
            id: program.organizationid,
            title: program.organization_name,
            description: program.organization_description,
            is_deleted: false,
          },
          channel_partner: {
            id: '305744f2-b590-4f82-8a29-35b5f9354d8f',
            name: 'avpn',
            url: 'avpn',
            email: 'avpn.outcomex.com',
          },
          igpid: program.id,
          title: program.program_name,
          description: program.program_description,
          initial_units: program.program_impact,
          program_source: program.program_source,
          genome_insight: program.impact_genome_insight,
          reach: program.program_reach,
          available_units: program.program_impact,
          status: LISTED,
          eligibility_type_info: program.program_eligibility_type_info,
          sdg: program.program_sdg,
          primary_impact_area_info: {
            program_primary_focus_area:
              program.program_focus_area_info.program_primary_focus_area,
            program_primary_focus_area_id:
              program.program_focus_area_info.program_primary_focus_area_id,
            program_primary_focus_area_code:
              program.program_focus_area_info.program_primary_focus_area_code,
            program_primary_impact_area:
              program.program_focus_area_info.program_primary_impact_area,
            program_primary_impact_area_id:
              program.program_focus_area_info.program_primary_impact_area_id,
            program_primary_impact_area_code:
              program.program_focus_area_info.program_primary_impact_area_code,
          },
          primary_outcome_info: {
            program_primary_outcome_name:
              program.program_primary_outcome_info.program_primary_outcome_name,
            program_primary_outcome_description:
              program.program_primary_outcome_info
                .program_primary_outcome_description,
            program_primary_outcome_default_beneficiary:
              program.program_primary_outcome_info
                .program_primary_outcome_default_beneficiary,
            program_primary_outcome_default_beneficiary_description:
              program.program_primary_outcome_info
                .program_primary_outcome_default_beneficiary_description,
            program_primary_outcome_criterias:
              program.program_primary_outcome_info
                .program_primary_outcome_criterias,
            program_primary_outcome_impactlanguage:
              program.program_primary_outcome_info
                .program_primary_outcome_impactlanguage,
            program_primary_outcome_id:
              program.program_primary_outcome_info.program_primary_outcome_id,
            program_primary_outcome_code:
              program.program_primary_outcome_info.program_primary_outcome_code,
            program_primary_outcome_qualifier:
              outcomesHash[
                program.program_primary_outcome_info
                  .program_primary_outcome_name
              ]?.qualifiers || null,
            program_primary_outcome_definition:
              outcomesHash[
                program.program_primary_outcome_info
                  .program_primary_outcome_name
              ]?.definition || null,
          },
          program_budget_currency: {
            program_original_budget:
              program.program_budget_currency.program_original_budget,
            program_budget: program.program_budget_currency.program_budget,
            program_currency: program.program_budget_currency.program_currency,
            program_cpo_currency:
              program.program_budget_currency.program_cpo_currency,
            program_original_currency:
              program.program_budget_currency.program_original_currency,
          },
          program_dates: {
            program_start_date: program.program_dates.program_start_date,
            program_end_date: program.program_dates.program_end_date,
            program_expired_date: DateUtils.addMonths(
              program.program_dates.program_end_date,
              24
            ),
            program_first_verified_date:
              program.program_dates.program_first_verified_date,
            program_last_verified_date:
              program.program_dates.program_last_verified_date,
            program_registered_date:
              program.program_dates.program_registered_date,
            program_listing_date: new Date().toISOString(),
          },
          activities,
          benchmark: {
            program_cpo: program.benchmarks.program_cpo,
            program_efficiency_rate: program.benchmarks.program_efficiency_rate,
          },
          secondary_outcome_info: secondaryOutcome,
          secondary_focus_area_names:
            program.program_secondary_focus_area_names,
          secondary_impact_area_names:
            program.program_secondary_impact_area_names,
          validity_score: program.program_validity_score,
          rigor_score: program.program_rigor_score,
          relevance_score: program.program_relevance_score,
          evidence_score: program.program_evidence_score,
          intervention_locale: program.program_intervention_locale,
          physical_settings: program.program_physical_setting,
          ethnicity_categories: program.beneficiary_ethnicity_categories,
          location,
          scorecard_url: program.program_scorecard_url,
          dosage: program.program_dosage,
          frequency: program.program_frequency,
          duration: program.program_duration,
          beneficiary_type: program.program_beneficiary_type,
          beneficiary_overview: program.program_beneficiary_overview,
          additional_accomplishment: program.program_additional_accomplishments,
          beneficiary_age_percentage: agePercentage,
          beneficiary_ethnicity_percentage: ethnicityPercentage,
          beneficiary_other_percentage: otherPercentage,
          beneficiary_gender_percentage: genderPercentage,
          programIntensity: program.program_intensity_comment,
          outcomes_expired_notification_sent: false,
          // outcome achieved is units purchased
          outcomeAchieved: 0,
          nonProfitEvidenceDescription:
            program.program_evidence_measurement.program_evidence_explanation,
          gallery:
            programHash.find((pgm) => pgm.title === program.program_name)
              ?.gallery || [],
          video:
            programHash.find((pgm) => pgm.title === program.program_name)
              ?.video || null,
        };
        await container.items.upsert(item);
        resolve();
      })
  );
  await Promise.all(promiseList);
};

module.exports = { seedPrograms };
