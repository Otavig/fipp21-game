export default class BaseEntity {
  toJSON() {
    const prototype = Object.getPrototypeOf(this);
    return Object.fromEntries(Object.getOwnPropertyNames(prototype)
      .filter(name => Object.getOwnPropertyDescriptor(prototype, name).get)
      .map(name => [name, this[name]]));
  }
}
