import { faker } from '@faker-js/faker';

export class RandomData {
  static token(prefix = 'e2e') {
    return `${prefix}-${Date.now()}-${faker.string.alphanumeric({ length: 6, casing: 'lower' })}`;
  }

  static person() {
    return {
      firstName: faker.person.firstName().replace(/[^a-zA-Z'-]/g, ''),
      middleName: faker.person.middleName().replace(/[^a-zA-Z'-]/g, ''),
      lastName: faker.person.lastName().replace(/[^a-zA-Z'-]/g, ''),
    };
  }

  static employee() {
    const person = this.person();
    return {
      ...person,
      employeeId: faker.string.numeric(8),
      username: this.token('user').slice(0, 40),
      password: `Aa1!${faker.string.alphanumeric(10)}`,
      email: faker.internet.email(person),
    };
  }

  static name(prefix = 'Automation') {
    return `${prefix} ${this.token().slice(-12)}`;
  }

  static sentence() {
    return `${faker.lorem.sentence()} ${this.token('post')}`;
  }

  static futureDate(days = 7) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().slice(0, 10);
  }
}
