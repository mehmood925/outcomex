const { initializeDatabase } = require('../common/cosmos');
const containers = require('../constant/containers');

class OutcomeDal {
  static async getOutcomeContainer() {
    const db = await initializeDatabase();
    const outcomeContainer = db.container(containers.OUTCOME);
    return outcomeContainer;
  }

  static async getAllOutcomes() {
    const outcomeContainer = await OutcomeDal.getOutcomeContainer();
    const { resources: itemDefList } = await outcomeContainer.items
      .readAll()
      .fetchAll();
    return itemDefList;
  }
}

module.exports = OutcomeDal;
