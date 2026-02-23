export default class Task {
  constructor(id, title, description, status, priority, assignee) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = status;
    this.priority = priority;
    this.assignee = assignee;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      status: this.status,
      priority: this.priority,
      assignee: this.assignee
    };
  }

  static fromJSON(json) {
    return new Task(
      json.id,
      json.title,
      json.description,
      json.status,
      json.priority,
      json.assignee
    );
  }
}
