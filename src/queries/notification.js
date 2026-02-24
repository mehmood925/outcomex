class NotificationQueries {
  static listNotifications() {
    return `select c.title, c.description, c.is_read, c.created_at, c.route_key, c.receiver_id, c.type, c.id, c.logo from c where c.receiver_id = @receiver AND c.type = @type
        ORDER BY c.created_at DESC OFFSET @skip LIMIT @pageSize`;
  }

  static getUnReadNotificationsCounter() {
    return `select value count(1) FROM c where c.receiver_id = @receiver AND c.is_read = false`;
  }
}

module.exports = NotificationQueries;
