const moment = require('moment');

class DateUtils {
  static addMonths(isoDate, months) {
    const date = moment.utc(isoDate, moment.ISO_8601, true);
    if (!date.isValid()) {
      throw new Error(
        'Invalid date format. Please provide a valid ISO 8601 format date.'
      );
    }
    date.add(months, 'months');
    return date.toISOString();
  }
}
module.exports = DateUtils;
